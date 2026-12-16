import { create } from "zustand";
import { io } from "socket.io-client";

const useSocketStore = create((set, get) => ({

    socket: null,
    connected: false,

    connectSocket: (token) => {

        if (!token || get().socket) return;

        const socket = io(import.meta.env.VITE_API_URL, {
            auth: {
                token
            },
            autoConnect: false
        });

        socket.on("connect", () => {
            set({ connected: true });
        });

        socket.on("disconnect", () => {
            set({ connected: false });
        });

        socket.on("connect_error", (error) => {
            console.error("Socket connection failed:", error.message);
            set({ connected: false });
        });

        set({ socket });

        socket.connect();
    },

    disconnectSocket: () => {

        const socket = get().socket;

        if (socket) {
            socket.removeAllListeners();
            socket.disconnect();
        }

        set({
            socket: null,
            connected: false
        });
    }

}));

export default useSocketStore;