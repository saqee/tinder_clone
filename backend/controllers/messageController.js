import User from "../models/User.js"
import Message from "../models/Message.js"
import { getConnectedUsers, getIO } from "../socket/socket.server.js"
const getConversation = async (req, res) => {
  try {
    const { userId } = req.params
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id },
      ],
    }).sort("createdAt")
    return res.status(200).json({
      success: true,
      messages,
    })
  } catch (error) {
    return res.status(400).json({
      success: true,
      message: "server error",
    })
  }
}

const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body
    const newMessage = new Message({
      sender: req.user._id,
      content,
      receiver: receiverId,
    })
    await newMessage.save()
    const io = getIO()
    const connectedUsers = getConnectedUsers()
    const receiverSocketId = connectedUsers.get(receiverId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", {
        message: newMessage,
      })
    }
    return res.status(200).json({
      success: true,
      message: newMessage,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "server error",
    })
  }
}

export { getConversation, sendMessage }
