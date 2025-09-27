import io from "socket.io-client"

let socket = null
const SOCKET_URL = "http://localhost:5002"
export const initializeSocket = (userId) => {
  if (socket) {
    socket.disconnect()
  }
  socket = io(SOCKET_URL, {
    auth: {
      userId,
    },
  })
}

export const getSocket = () => {
  if (!socket) {
    throw new Error("no socket")
  }

  return socket
}

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
