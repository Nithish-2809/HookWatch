import { create } from "zustand";
import api from "../api/axios";

const useAuthStore = create((set) => ({
    user: null,
    token: localStorage.getItem("token"),
    loading: false,
    checkingAuth: true,

    register: async (formData) => {
        set({ loading: true });

        try {
            const res = await api.post("/auth/register", formData);
            return res.data;
        } finally {
            set({ loading: false });
        }
    },

    login: async (formData) => {
        set({ loading: true });

        try {
            const res = await api.post("/auth/login", formData);

            const { token, user } = res.data.data;

            localStorage.setItem("token", token);

            set({ token, user });

            return res.data;
        } finally {
            set({ loading: false });
        }
    },

    checkAuth: async () => {
        set({ checkingAuth: true });

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                set({ user: null, token: null });
                return;
            }

            const res = await api.get("/auth/me");

            set({
                user: res.data.data,
                token
            });

        } catch (error) {
            localStorage.removeItem("token");

            set({
                user: null,
                token: null
            });
        } finally {
            set({ checkingAuth: false });
        }
    },

    logout: () => {
        localStorage.removeItem("token");

        set({
            user: null,
            token: null
        });
    }
}));

export default useAuthStore;