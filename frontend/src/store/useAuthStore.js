import { create } from "zustand"
import { axiosInstance } from "../lib/axios"
import toast from "react-hot-toast"
import { disconnectSocket, initializeSocket } from "../socket/socket.client"
export const useAuthStore = create((set) => ({
  authUser: null,
  loading: false,
  checkingAuth: true,
  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/me")
      initializeSocket(res.data.user._id)
      set({ authUser: res.data.user })
    } catch (error) {
      toast.error(error.response.data.message || "Something went wrong")
    } finally {
      set({ checkingAuth: false })
    }
  },
  login: async (loginData) => {
    try {
      set({ loading: true })
      const res = await axiosInstance.post("/auth/login", loginData)
      set({ authUser: res.data.user })
      initializeSocket(res.data.user._id)

      toast.success("login successfully")
    } catch (error) {
      toast.error(error.response.data.message || "Something went wrong")
    } finally {
      set({ loading: false })
    }
  },
  signup: async (signUpData) => {
    try {
      set({ loading: true })
      const res = await axiosInstance.post("/auth/signup", signUpData)
      console.log(res.data)
      set({ authUser: res.data.user })
      initializeSocket(res.data.user._id)

      toast.success("Account created successfully")
    } catch (error) {
      toast.error(error.response.data.message || "Something went wrong")
    } finally {
      set({ loading: false })
    }
  },
  logout: async () => {
    try {
      const res = await axiosInstance.post("/auth/logout")
      disconnectSocket()
      if (res.status === 200) set({ authUser: null })
    } catch (error) {
      toast.error(error.response.data.message || "Something went wrong")
    }
  },
}))
