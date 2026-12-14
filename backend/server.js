import express from "express";
import cors from "cors";
import { createServer } from "node:http";

import connectDB from "./src/config/db.js";
import { initSocket } from "./src/socket/socket.js";
import authRoutes from "./src/routes/authRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import postRoutes from "./src/routes/postRoutes.js";
import chatRoutes from "./src/routes/chatRoutes.js";
import aiRoutes from "./src/routes/aiRoutes.js";

const app = express();
const server = createServer(app); // one server for both Express (APIs) and Socket.IO (chat)
initSocket(server);

// ---------- Middleware ----------
app.use(cors({ origin: process.env.CLIENT_URL })); // allow our React app to call the API
app.use(express.json()); // read JSON from req.body

// ---------- Routes ----------
app.get("/", (req, res) => res.send("ConnectIQ API is running 🚀"));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/ai", aiRoutes);

// ---------- Errors ----------
app.use((req, res) => res.status(404).json({ message: "Route not found" }));

// Express 5 sends every error (even from async functions) here automatically
app.use((err, req, res, next) => {
  const badRequest = ["ValidationError", "CastError", "MulterError"].includes(err.name);
  const message = err.name === "CastError" ? "Invalid id" : err.message;
  res.status(badRequest ? 400 : 500).json({ message: message || "Something went wrong" });
});

// ---------- Start ----------
const PORT = process.env.PORT || 8000;
await connectDB();
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
