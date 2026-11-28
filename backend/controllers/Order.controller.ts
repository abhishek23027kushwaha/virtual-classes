import type { Request, Response } from "express";
import dotenv from "dotenv";
dotenv.config();
import Razorpay from "razorpay";
import mongoose from "mongoose";
import Course from "../models/courseModel.js";
import User from "../models/userModel.js";

const RazorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID as string,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

interface RazorpayOrderBody {
  courseId?: string;
}

interface VerifyPaymentBody {
  courseId?: string;
  userId?: string;
  razorpay_order_id?: string;
}

export const RazorpayOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.body as RazorpayOrderBody;

    if (!courseId) {
      res.status(400).json({ message: "courseId required" });
      return;
    }

    const course = await Course.findById(courseId);

    if (!course) {
      res.status(404).json({ message: "course not found" });
      return;
    }

    const order = await RazorpayInstance.orders.create({
      amount: Number(course.price) * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    res.status(200).json(order);
  } catch (error: unknown) {
    console.error("Razorpay Error:", error);
    res.status(500).json({ message: "Order creation failed" });
  }
};

export const verifyPayment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId, userId, razorpay_order_id } =
      req.body as VerifyPaymentBody;
    console.log(courseId, userId, razorpay_order_id);
    const orderInfo = await RazorpayInstance.orders.fetch(
      razorpay_order_id as string
    );
    if (orderInfo.status === "paid") {
      const user = await User.findById(userId);
      const courseObjectId = courseId as unknown as mongoose.Types.ObjectId;
      if (!user!.enrolledCourses.includes(courseObjectId)) {
        await user!.enrolledCourses.push(courseObjectId);
        await user!.save();
      }
      const course = await Course.findById(courseId).populate("lectures");
      const userObjectId = userId as unknown as mongoose.Types.ObjectId;
      if (!course!.enrolledStudents.includes(userObjectId)) {
        await course!.enrolledStudents.push(userObjectId);
        await course!.save();
      }
      res.status(200).json({ message: "payment successfully" });
      return;
    }
  } catch (error: unknown) {
    console.log(error);
    res.status(400).json({ message: "payment failed" });
  }
};
