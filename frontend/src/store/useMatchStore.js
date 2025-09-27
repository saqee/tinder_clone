import { create } from "zustand"
import { axiosInstance } from "../lib/axios"
import toast from "react-hot-toast"
import { getSocket } from "../socket/socket.client"

export const useMatchStore = create((set) => ({
  isLoadingMyMatches: false,
  isLoadingUser: false,
  matches: [],
  userProfiles: [],
  swipeFeedback: null,
  getMyMatches: async () => {
    try {
      set({ isLoadingMyMatches: true })
      const res = await axiosInstance.get("/matches")
      console.log(res)
      set({ matches: res.data.matches })
    } catch (error) {
      set({ matches: [] })
      toast.error(error.response.data.message || "something went wrong")
    } finally {
      set({ isLoadingMyMatches: false })
    }
  },
  getUserProfiles: async () => {
    try {
      set({ isLoadingUser: true })
      const res = await axiosInstance.get("/matches/user-profiles")
      console.log(res)
      set({ userProfiles: res.data.user })
    } catch (error) {
      set({ userProfiles: [] })
      toast.error(error.response.data.message || "something went wrong")
    } finally {
      set({ isLoadingUser: false })
    }
  },
  swipeLeft: async (user) => {
    try {
      const res = await axiosInstance.post(`/matches/swipe-left/${user._id}`)
      set({ swipeFeedback: "passed" })
    } catch (error) {
      toast.error("failed to swipe")
    } finally {
      setTimeout(() => {
        set({ swipeFeedback: null })
      }, 1500)
    }
  },
  swipeRight: async (user) => {
    try {
      set({ swipeFeedback: "liked" })
      const res = await axiosInstance.post(`/matches/swipe-right/${user._id}`)
      console.log(res)
    } catch (error) {
      toast.error("failed to swipe")
    } finally {
      setTimeout(() => {
        set({ swipeFeedback: null })
      }, 1500)
    }
  },
  subscribeToNewMatches: () => {
    try {
      const socket = getSocket()
      socket.on("newMatch", (newMatch) => {
        set((state) => ({
          matches: [...state.matches, newMatch],
        }))
        toast.success("you got a new match")
      })
    } catch (error) {
      console.log(error)
    }
  },
  unsubscribeFromNewMatch: () => {
    try {
      const socket = getSocket()
      socket.off("newMatch")
    } catch (error) {
      console.log(error)
    }
  },
}))
