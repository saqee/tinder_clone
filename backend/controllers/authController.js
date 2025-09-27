import User from "../models/User.js"
import jwt from "jsonwebtoken"
const signToken = (userId) => {
  const token = jwt.sign({ userId }, process.env.SECRET, {
    expiresIn: "15d",
  })
  return token
}

const signup = async (req, res) => {
  try {
    const { name, email, password, age, gender, genderPreference } = req.body
    if (!name || !email || !password || !age || !gender || !genderPreference) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      })
    }
    if (age < 18) {
      return res.status(400).json({
        success: false,
        message: "You must at lest 18 years old",
      })
    }
    const newUser = await User.create({
      name,
      email,
      password,
      age,
      gender,
      genderPreference,
    })
    const token = signToken(newUser._id)

    res.cookie("tinder_token", token, {
      maxAge: 15 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
      httpOnly: true, // prevents XSS attacks
      sameSite: "strict", // prevents CSRF attacks
      secure: process.env.NODE_ENV === "production",
    })
    res.status(201).json({
      success: true,
      user: newUser,
    })
  } catch (error) {
    console.log("Error in signup controller:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      })
    }

    const user = await User.findOne({ email }).select("+password")
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
    }
    const token = signToken(user._id)

    res.cookie("tinder_token", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
      httpOnly: true, // prevents XSS attacks
      sameSite: "strict", // prevents CSRF attacks
      secure: process.env.NODE_ENV === "production",
    })

    res.status(200).json({
      success: true,
      user,
    })
  } catch (error) {
    console.log("Error in login controller:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
}

const logout = async (req, res) => {
  try {
    res.clearCookie("tinder_token")
    res.status(200).json({ success: true, message: "Logged out successfully" })
  } catch (error) {
    console.log("Error in login controller:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
}

export { signup, login, logout }
