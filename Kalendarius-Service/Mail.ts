import nodemailer from 'nodemailer'

export class Mail {

    constructor(host, port, user, password) {
        this.host = host;
        this.port = port;
        this.user = user;
        this.password = password;
    }

    async sendMail(sender, receiver, subject, message, cc=null, attachments=null) {
        let transporter = nodemailer.createTransport({
            host: this.host,
            port: this.port,
            secureConnection: true,
            auth: {
                user: this.user,
                pass: this.password
            }
            /*tls: {
                ciphers:'SSLv3',
                rejectUnauthorized: false
            }*/
        });

        let mailObj = {
            from: sender,
            to: receiver,
            subject: subject,
            text: message
        };

        if (cc !== null && cc !== '') {
            mailObj.cc = cc;
        }

        if (attachments) {
            mailObj.attachments = attachments
        }

        try {
            await transporter.sendMail(mailObj);
            return true;
        } catch (err) {
            //this.base.logSystemEvent("Sending Email failed...");
            //this.base.logSystemEvent(err);
            return false;
        }
    }
}