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

export interface Appointment {
	_id: string;
	title: string;
	datetime: string;
	duration: number;
	info: string;
}

export async function getAppointments(): Promise<Appointment[]> {
	const client = getApiClient();
	const r = await client.get<Appointment[]>('/appointments');
	return r.data;
}

export async function createAppointment(appointment: Appointment): Promise<{status: string}> {
	const client = getApiClient();
	const r = await client.post<{status: string}>('/appointments', appointment);
	return r.data;
}

export async function deleteAppointment(id: string): Promise<{status: string}> {
	const client = getApiClient();
	const r = await client.delete<{status: string}>(`/appointments/${id}`);
	return r.data;
}

export interface Task {
	_id: string;
	name: string;
	description: string;
	status: number;
	priority: number;
	deadline: string;
}

export async function getTasks(): Promise<Task[]> {
	const client = getApiClient();
	const r = await client.get<Task[]>('/tasks');
	return r.data;
}

export async function createTask(task: Task): Promise<{status: string}> {
	const client = getApiClient();
	const r = await client.post<{status: string}>('/tasks', task);
	return r.data;
}

export async function deleteTask(id: string): Promise<{status: string}> {
	const client = getApiClient();
	const r = await client.delete<{status: string}>(`/tasks/${id}`);
	return r.data;
}

export async function createAccount(token: string, email: string, username: string, password: string) {
	const client = getApiClient();
	const r = await client.post('/create-account', {token, email, username, password});
	return r.data;
}
