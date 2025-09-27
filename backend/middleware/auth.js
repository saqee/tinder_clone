import jwt from "jsonwebtoken"
import User from "../models/User.js"
export const protectRoute = async (req, res, next) => {
  const token = req.cookies.tinder_token
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized - No token provided",
    })
  }
  const decoded = jwt.verify(token, process.env.SECRET)
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: "Not authorized - Invalid token",
    })
  }
  const currentUser = await User.findById(decoded.userId)
  req.user = currentUser
  next()
}
