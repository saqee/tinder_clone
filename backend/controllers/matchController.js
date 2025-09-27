import User from "../models/User.js"
import { getConnectedUsers, getIO } from "../socket/socket.server.js"

const getMatches = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "matches",
      "name image"
    )
    return res.status(200).json({
      success: true,
      matches: user.matches,
    })
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "server error",
    })
  }
}

const getUserProfiles = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id)
    const users = await User.find({
      $and: [
        {
          _id: {
            $ne: currentUser._id,
          },
        },
        {
          _id: {
            $nin: currentUser.likes,
          },
        },
        {
          _id: {
            $nin: currentUser.dislikes,
          },
        },
        {
          _id: {
            $nin: currentUser.matches,
          },
        },
        {
          gender:
            currentUser.genderPreference === "both"
              ? { $in: ["male", "female"] }
              : currentUser.genderPreference,
        },
        {
          genderPreference: {
            $in: [currentUser.gender, "both"],
          },
        },
      ],
    })
    return res.status(200).json({
      success: true,
      user: users,
    })
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "server error",
    })
  }
}

const swipeLeft = async (req, res) => {
  try {
    const { dislikedUserId } = req.params
    const currentUser = await User.findById(req.user._id)
    currentUser.dislikes.push(dislikedUserId)
    await currentUser.save()
    return res.status(200).json({
      success: true,
      user: currentUser,
    })
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "server error",
    })
  }
}

const swipeRight = async (req, res) => {
  try {
    const { likedUserId } = req.params
    const currentUser = await User.findById(req.user._id)
    const likedUser = await User.findById(likedUserId)
    if (!likedUser) {
      return res.status(404).json({
        success: false,
        message: "user not found",
      })
    }
    if (!currentUser.likes.includes(likedUserId)) {
      currentUser.likes.push(likedUserId)
      await currentUser.save()
      if (likedUser.likes.includes(currentUser._id)) {
        currentUser.matches.push(likedUserId)
        likedUser.matches.push(currentUser._id)
        await Promise.all([await currentUser.save(), await likedUser.save()])

        //send notification
        let io = getIO()
        const connectedUsers = getConnectedUsers()
        const likedUserSocketId = connectedUsers.get(likedUserId)
        if (likedUserSocketId) {
          io.to(likedUserSocketId).emit("newMatch", {
            _id: currentUser._id,
            name: currentUser.name,
            image: currentUser.image,
          })
        }

        const currentSocketId = connectedUsers.get(currentUser._id.toString())
        if (currentSocketId) {
          io.to(currentSocketId).emit("newMatch", {
            _id: likedUser._id,
            name: likedUser.name,
            image: likedUser.image,
          })
        }
      }
    }
    return res.status(200).json({
      success: true,
      user: currentUser,
    })
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "server error",
    })
  }
}

export { getMatches, getUserProfiles, swipeLeft, swipeRight }
