import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
    throw new Error("VITE_API_URL is not configured");
}

const api = axios.create({
    baseURL: `${API_URL}/api`
});

api.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,

    (error) => {

        const url = error.config?.url;

        const isAuthRequest =
            url === "/auth/login" ||
            url === "/auth/register" ||
            url === "/auth/me";

        if (
            error.response?.status === 401 &&
            !isAuthRequest &&
            localStorage.getItem("token")
        ) {
            localStorage.removeItem("token");
            window.location.replace("/login");
        }

        return Promise.reject(error);
    }
);

export default api;