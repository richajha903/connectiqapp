import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;
const onlineUsers = new Set(); // ids of users who are online right now

export const initSocket = (server) => {
  io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });

  // Only logged-in users can connect.
  // Frontend: io(SERVER_URL, { auth: { token } })
  io.use((socket, next) => {
    try {
      const { id } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      socket.userId = id;
      next();
    } catch {
      next(new Error("Not authorized"));
    }
  });

  io.on("connection", (socket) => {
    // Each user joins a "room" named with their id, so we can message them directly
    socket.join(socket.userId);
    onlineUsers.add(socket.userId);
    io.emit("getOnlineUsers", [...onlineUsers]);

    // Typing indicator: tell the other person "I am typing..." / "I stopped typing"
    socket.on("typing", (toUserId) => io.to(String(toUserId)).emit("typing", socket.userId));
    socket.on("stopTyping", (toUserId) => io.to(String(toUserId)).emit("stopTyping", socket.userId));

    socket.on("disconnect", () => {
      onlineUsers.delete(socket.userId);
      io.emit("getOnlineUsers", [...onlineUsers]);
    });
  });
};

// Send a real-time event to one user (used when a new message is sent)
export const emitToUser = (userId, event, data) => {
  io.to(userId.toString()).emit(event, data);
};
