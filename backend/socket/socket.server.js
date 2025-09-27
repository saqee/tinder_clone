import { Server } from "socket.io"
let io
const connectedUser = new Map()

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  })
  io.use((socket, next) => {
    const userId = socket.handshake.auth.userId
    if (!userId) return next(new Error("Invalid user ID"))
    socket.userId = userId
    next()
  })
  io.on("connection", (socket) => {
    connectedUser.set(socket.userId, socket.id)
    socket.on("disconnect", () => {
      connectedUser.delete(socket.uerId)
    })
  })
}

export const getIO = () => {
  if (!io) {
    throw new Error("Socket io is not initialized")
  }
  return io
}

export const getConnectedUsers = () => connectedUser
