"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/ui/ToastContainer";

interface SocketContextType {
    socket: Socket | null;
    connected: boolean;
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    connected: false,
});

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

export function SocketProvider({ children }: { children: React.ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [connected, setConnected] = useState(false);
    const { data: session } = authClient.useSession();
    const { addToast } = useToast();

    const userId = session?.user?.id;

    // A new connection per user, so logging out drops the old user's notifications.
    useEffect(() => {
        const socketInstance = io(SOCKET_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            // Runs on every (re)connect, so the token is always fresh.
            auth: (cb) => {
                if (!userId) return cb({});
                authClient.token().then(
                    ({ data }) => cb({ token: data?.token }),
                    () => cb({}),
                );
            },
        });

        socketInstance.on("connect", () => {
            setConnected(true);
        });

        socketInstance.on("disconnect", () => {
            setConnected(false);
        });

        // The effect creates the socket, so it has to be stored in state for the components below.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, [userId]);

    // Show notifications as toasts
    useEffect(() => {
        if (socket) {
            const handleNotification = (notif: { title: string; message: string; link?: string }) => {
                addToast({
                    title: notif.title,
                    message: notif.message,
                    link: notif.link,
                });
            };

            socket.on("notification", handleNotification);

            return () => {
                socket.off("notification", handleNotification);
            };
        }
    }, [socket, addToast]);

    return (
        <SocketContext.Provider value={{ socket, connected }}>
            {children}
        </SocketContext.Provider>
    );
}

export function useSocket() {
    return useContext(SocketContext);
}