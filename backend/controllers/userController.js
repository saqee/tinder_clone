import cloudinary from "../config/cloudinary.js"
import User from "../models/User.js"

export const updateProfile = async (req, res) => {
  try {
    const { image, ...otherData } = req.body

    let updatedData = otherData
    if (image) {
      if (image.startsWith("data:image")) {
        const uploadResponse = await cloudinary.uploader.upload(image)
        updatedData.image = uploadResponse.secure_url
      }
    }
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updatedData,
      {
        new: true,
      }
    )
    return res.status(200).json({
      success: true,
      user: updatedUser,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}
