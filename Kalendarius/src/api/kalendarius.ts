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

export interface AppointmentEntry {
	_id: string;
	title: string;
	datetime: string;
	duration: number;
	info: string;
}

export async function getAppointments(): Promise<AppointmentEntry[]> {
	const client = getApiClient();
	const r = await client.get<AppointmentEntry[]>('/appointments');
	return r.data;
}

export interface Appointment {
	title: string;
	datetime: string;
	duration: number;
	info: string;
}

export async function createAppointment(appointment: Appointment): Promise<{status: string}> {
	const client = getApiClient();
	const r = await client.post<{status: string}>('/appointments', appointment);
	return r.data;
}

export interface TaskEntry {
	_id: string;
	name: string;
	description: string;
	status: number;
	priority: number;
}

export async function getTasks(): Promise<TaskEntry[]> {
	const client = getApiClient();
	const r = await client.get<TaskEntry[]>('/tasks');
	return r.data;
}

export async function createAccount(token: string, email: string, username: string, password: string) {
	const client = getApiClient();
	const r = await client.post('/create-account', {token, email, username, password});
	return r.data;
}
