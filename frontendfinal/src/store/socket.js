import { io } from "socket.io-client";
import { SERVER_URL } from "./api";

// One socket for the whole app. It connects only after login (see connectSocket in chatSlice).
export const socket = io(SERVER_URL, { autoConnect: false });
