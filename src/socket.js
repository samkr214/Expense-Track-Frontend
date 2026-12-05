import { io } from "socket.io-client";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3000";

export function createSocketConnection(token) {
    return io(API_URL, {
        auth: {
            token
        },
        transports: ["websocket"],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000
    });
}