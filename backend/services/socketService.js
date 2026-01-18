import { Server as SocketIOServer } from "socket.io";
import { decodeToken } from "../middleware/authMiddleware.js";
import User from "../models/User.js";

let io;

export const initSocket = (httpServer, corsOptions = {}) => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin:
        corsOptions.origin ??
        corsOptions.origins ??
        corsOptions.allowedOrigins ??
        corsOptions,
      credentials: corsOptions.credentials ?? true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error("Unauthorized: missing token"));
      }

      const decoded = decodeToken(token);
      const user = await User.findByPk(decoded.id, { attributes: ["id", "role"] });
      if (!user) {
        return next(new Error("Unauthorized: user not found"));
      }

      socket.user = { id: user.id, role: user.role };
      socket.join(`user:${user.id}`);
      if (user.role === "admin") {
        socket.join("admins");
      }

      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected ${socket.id} (user: ${socket.user?.id})`);

    socket.on("disconnect", () => {
      console.log(`🔌 Socket disconnected ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io has not been initialized.");
  }
  return io;
};

export const emitToUser = (userId, event, payload) => {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, payload);
};

export const emitToAdmins = (event, payload) => {
  if (!io) return;
  io.to("admins").emit(event, payload);
};

