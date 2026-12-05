import { useEffect, useRef, useState } from "react";
import { createSocketConnection } from "../socket";

export function useRealtimeExpenses(token, refreshExpenses) {
    const [connectionStatus, setConnectionStatus] =
        useState("Disconnected");

    const refreshRef = useRef(refreshExpenses);

    // Keep the latest refresh function available
    useEffect(() => {
        refreshRef.current = refreshExpenses;
    }, [refreshExpenses]);

    useEffect(() => {
        if (!token) {
            setConnectionStatus("Disconnected");
            return;
        }

        const socket = createSocketConnection(token);

        socket.on("connect", () => {
            console.log("Socket connected:", socket.id);
            setConnectionStatus("Connected");
        });

        socket.on("disconnect", (reason) => {
            console.log("Socket disconnected:", reason);
            setConnectionStatus("Disconnected");
        });

        socket.on("connect_error", (error) => {
            console.error("Socket connection error:", error.message);
            setConnectionStatus("Connection error");
        });

        socket.on("expenses:changed", () => {
            console.log("Expense changed. Refreshing expenses...");

            if (refreshRef.current) {
                refreshRef.current();
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [token]);

    return connectionStatus;
}