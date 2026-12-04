import { clearAuth, getApiClient, setAuthToken } from "./apiClient";

export async function login(username: string, password: string) {
	const client = getApiClient();
	const r = await client.post('/login', {username, password});
	if (r.data.status === "success" && typeof r.data.token === "string") {
		setAuthToken(r.data.token);
	}
	return r.data;
}

export function logout() {
	clearAuth();
}

export async function signup(email: string, gn: string, sn: string) {
	const client = getApiClient();
	const r = await client.post('/signup', {email: email, sn: sn, gn: gn});
	return r.data;
}

export async function signupLoad(token: string) {
	const client = getApiClient();
	const r = await client.get(`/signup/${token}`);
	return r.data;
}

export async function checkUsername(username: string) {
	const client = getApiClient();
	const r = await client.get(`/user/check/${username}`);
	return r.data;
}

export async function getUserData() {
	const client = getApiClient();
	const r = await client.get<{gn: string; sn: string}>('/user');
	return r.data;
}

export async function createAccount(token: string, email: string, username: string, password: string) {
	const client = getApiClient();
	const r = await client.post('/create-account', {token, email, username, password});
	return r.data;
}
