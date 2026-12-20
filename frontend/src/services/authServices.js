import api from "../api/api";

export const registerUser = async (data) => {
	const res = await api.post("/auth/register", data);
	return res.data;
};

export const loginUser = async (data) => {
	const res = await api.post("/auth/login", data);

	return res.data;
};

export const demoLogin = async (role) => {
	const res = await api.post("/auth/demo-login", { role });
	return res.data;
};
