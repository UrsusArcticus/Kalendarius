import { Elysia, t } from 'elysia'
import { cors } from '@elysiajs/cors'
import { jwt } from '@elysiajs/jwt'
import { MongoClient, ObjectId } from 'mongodb'
import { status } from './Utils.ts'
import { Mail } from './Mail.ts'

const texts = await Bun.file('./texts.json').json();
if (!process.env.DB_URI || !process.env.DB_NAME || !process.env.MAIL_HOST || !process.env.MAIL_PORT || !process.env.MAIL_USER || !process.env.MAIL_PW || !process.env.APP_MAIL || !process.env.FRONTEND_URL || !process.env.JWT_SECRET) {
    console.error(texts.missing_env_vars);
    process.exit(1);
}
let dbClient: MongoClient;
try {
    dbClient = await MongoClient.connect(process.env.DB_URI);
} catch {
    console.error('Failed to connect to MongoDB; exiting.');
    process.exit(1);
}

function isPublicRoute(path: string) {
    return path === '/login'
        || path === '/signup'
        || /^\/signup\/[^/]+$/.test(path)
        || path === '/create-account'
        || /^\/user\/check\/[^/]+$/.test(path);
}

const app = new Elysia()
	.use(cors({
        origin: /localhost:5173$/
    }))
    .use(
        jwt({
            name: 'jwt',
            secret: process.env.JWT_SECRET
        })
    )
    .derive(async ({request, jwt}) => {
        const path = new URL(request.url).pathname;
        const authRequired = !isPublicRoute(path);
        if (!authRequired) return {authRequired, user_id: null};

        const authorization = request.headers.get('authorization');
        const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
        const payload = token ? await jwt.verify(token) : false;
        const user_id = payload && typeof payload.sub === 'string' && ObjectId.isValid(payload.sub)
            ? new ObjectId(payload.sub)
            : null;

        return {authRequired, user_id};
    })
    .onBeforeHandle(({authRequired, user_id, set}) => {
        if (!authRequired || user_id) return;
        set.status = 401;
        return status(false, 'invalid_token');
    })
    .get('/login', async ({request, jwt, set}) => {
        const authorization = request.headers.get('authorization');
        const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
        if (!token || !(await jwt.verify(token))) {
            set.status = 401;
            return status(false, 'invalid_token');
        }
        return status(true);
    })
	.post('/login', async ({body, jwt, set}) =>  {
        const users_collection = dbClient.db(process.env.DB_NAME).collection('users');
        const user = await users_collection.findOne({username: body.username});
        if (user === null || !(await Bun.password.verify(body.password, user.password))) {
            set.status = 401;
            return status(false, 'invalid_credentials');
        }
        const token = await jwt.sign({
            sub: user._id.toString(),
            username: user.username,
            exp: Math.floor(Date.now() / 1000) + 60 * 60
        });
        return {...status(true), token, token_type: 'Bearer'};
    }, {
        body: t.Object({
            username: t.String(),
            password: t.String()
        })
    })
    .post('/signup', async ({body}) =>  {
        const email = body.email;
        const signup_collection = dbClient.db(process.env.DB_NAME).collection('signups');
        const token = crypto.randomUUID();
        const count = await signup_collection.countDocuments({email: email});
        if ( count > 0 ) {
            return status(false, "exists")
        }
        let res = await signup_collection.insertOne({sn: body.sn, gn: body.gn, email: email, token: token, createdOn: new Date()});
        const mailer = new Mail(process.env.MAIL_HOST, process.env.MAIL_PORT, process.env.MAIL_USER, process.env.MAIL_PW);
        const mb = texts.registration.replace("#name#", body.gn + " " + body.sn).replace("#link#", `${process.env.FRONTEND_URL}/create-account?t=${token}`);
        mailer.sendMail(process.env.APP_MAIL, email, "Kalendarius Registration", mb);
        return status(res.acknowledged)
    }, {
        body: t.Object({
            sn: t.String(),
            gn: t.String(),
            email: t.String()
        })
    })
    .get('/signup/:token', async ({params, set}) => {
        const signup_collection = dbClient.db(process.env.DB_NAME).collection('signups');
        const signup = await signup_collection.findOne({token: params.token})
        if (signup === null) {
            set.status = 404;
            return status(false, 'not_found');
        }
        return {email: signup.email}
    })
    .get('/user/check/:username', async ({params}) => {
        const users_collection = dbClient.db(process.env.DB_NAME).collection('users');
        const user = await users_collection.findOne({username: params.username});
        return status(user == null)
    })
    .post('/create-account', async ({body}) => {
        const signup_collection = dbClient.db(process.env.DB_NAME).collection('signups');
        const user_collection = dbClient.db(process.env.DB_NAME).collection('users');
        const signup_data = await signup_collection.findOne({email: body.email, token: body.token});
        if (signup_data === null) return status(false);
        const password = await Bun.password.hash(body.password);
        const result = await user_collection.insertOne({
            _id: new ObjectId(),
            email: signup_data.email,
            sn: signup_data.sn,
            gn: signup_data.gn,
            username: body.username,
            password,
            createdOn: new Date()
        });
        if (result.acknowledged) {
            await signup_collection.deleteOne({token: signup_data.token});
        }
        return status(result.acknowledged);
    }, {
        body: t.Object({
            token: t.String(),
            email: t.String(),
            username: t.String(),
            password: t.String()
        })
    })
    .get('/user', async ({user_id, set}) => {
        const users_collection = dbClient.db(process.env.DB_NAME).collection('users');
        const user = await users_collection.findOne(
            {_id: user_id!},
            {projection: {gn: 1, sn: 1}}
        );
        if (user === null) {
            set.status = 404;
            return status(false, 'user_not_found');
        }

        return {gn: user.gn, sn: user.sn};
    })
    .get('/appointments', async ({user_id}) => {
        const appointments_collection = dbClient.db(process.env.DB_NAME).collection('appointments_collection');
        return await appointments_collection.find({user_id: user_id!}).toArray();
    })
    .post('/appointments', async ({user_id, body}) => {
        const appointments_collection = dbClient.db(process.env.DB_NAME).collection('appointments_collection');
        const result = await appointments_collection.insertOne({
            user_id: user_id!,
            title: body.title,
            datetime: body.datetime,
            duration: body.duration,
            info: body.info
        });
        return status(result.acknowledged);
    }, {
        body: t.Object({
            title: t.String(),
            datetime: t.String(),
            duration: t.Number(),
            info: t.String()
        })
    })
    .delete('/appointments/:id', async ({user_id, params, set}) => {
        const appointments_collection = dbClient.db(process.env.DB_NAME).collection('appointments_collection');
        const result = await appointments_collection.deleteOne({
            _id: new ObjectId(params.id),
            user_id: user_id!
        });
        if (result.deletedCount === 0) {
            set.status = 404;
            return status(false, 'appointment_not_found');
        }
        return status(true);
    })
    .get('/tasks', async ({user_id}) => {
        const task_collection = dbClient.db(process.env.DB_NAME).collection('task_collection');
        return await task_collection.find({user_id: user_id!}).toArray();
    })
    .post('/tasks', async ({user_id, body}) => {
        const task_collection = dbClient.db(process.env.DB_NAME).collection('task_collection');
        const result = await task_collection.insertOne({
            user_id: user_id!,
            name: body.name,
            description: body.description,
            deadline: body.deadline,
            status: body.status,
            priority: body.priority
        });
        return status(result.acknowledged);
    }, {
        body: t.Object({
            name: t.String(),
            description: t.String(),
            deadline: t.String(),
            status: t.Number(),
            priority: t.Number()
        })
    })
    .delete('/tasks/:id', async ({user_id, params, set}) => {
        const task_collection = dbClient.db(process.env.DB_NAME).collection('task_collection');
        const result = await task_collection.deleteOne({
            _id: new ObjectId(params.id),
            user_id: user_id!
        });
        if (result.deletedCount === 0) {
            set.status = 404;
            return status(false, 'task_not_found');
        }
        return status(true);
    })
	.listen(process.env.PORT)

console.log("Kalendarius Service wurde gestartet...\n");