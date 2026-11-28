import type { Request, Response } from "express";
import uploadOnCloudinary from "../config/cloudinary.js";
import User from "../models/userModel.js";

interface UpdateProfileBody {
  name?: string;
  description?: string;
}

export const getCurrentUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.userId)
      .select("-password")
      .populate("enrolledCourses");
    if (!user) {
      res.status(400).json({ message: "user does not found" });
      return;
    }
    res.status(200).json(user);
  } catch (error: unknown) {
    console.log(error);
    res.status(400).json({ message: "get current user error" });
  }
};

export const UpdateProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { name, description } = req.body as UpdateProfileBody;
    let photoUrl: string | null | undefined;
    if (req.file) {
      photoUrl = await uploadOnCloudinary(req.file.path);
    }
    const updateData: {
      name?: string;
      description?: string;
      photoUrl?: string;
    } = { name, description };
    if (photoUrl) {
      updateData.photoUrl = photoUrl;
    }
    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
    }).select("-password");

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    res.status(200).json(user);
  } catch (error: unknown) {
    console.log(error);
    res.status(500).json({ message: `Update Profile Error ${error}` });
  }
};
