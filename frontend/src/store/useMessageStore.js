import { create } from "zustand"
import toast from "react-hot-toast"
import { axiosInstance } from "../lib/axios"
import { getSocket } from "../socket/socket.client"
import { useAuthStore } from "./useAuthStore"
export const useMessageStore = create((set) => ({
  messages: [],
  loading: true,
  sendMessage: async (receiverId, content) => {
    try {
      set((state) => ({
        messages: [
          ...state.messages,
          {
            _id: Date.now(),
            sender: useAuthStore.getState().authUser._id,
            content,
          },
        ],
      }))
      const res = await axiosInstance.post("/messages/send", {
        receiverId,
        content,
      })
      console.log("message sent", res.data)
    } catch (error) {
      console.log(error)
    }
  },
  getMessages: async (userId) => {
    try {
      set({ loading: true })
      const res = await axiosInstance.get(`/messages/conversation/${userId}`)
      set({ messages: res.data.messages })
    } catch (error) {
      console.log(error)
      //set({ messages: [] })
    } finally {
      set({ loading: false })
    }
  },
  subscribeToMessages: () => {
    const socket = getSocket()
    socket.on("newMessage", ({ message }) => {
      if (message) {
        set((state) => ({
          messages: [...state.messages, message],
        }))
      }
    })
  },
}))
