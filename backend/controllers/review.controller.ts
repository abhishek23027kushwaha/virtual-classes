import type { Request, Response } from "express";
import Review from "../models/reviewModel.js";
import Course from "../models/courseModel.js";

interface AddReviewBody {
  rating?: number;
  comment?: string;
  courseId?: string;
}

interface ReviewCourseParams {
  courseId?: string;
}

export const addReview = async (req: Request, res: Response): Promise<void> => {
  try {
    const { rating, comment, courseId } = req.body as AddReviewBody;
    const userId = req.userId;
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    // Optional: prevent duplicate review by same user
    const alreadyReviewed = await Review.findOne({
      course: courseId,
      user: userId,
    });
    if (alreadyReviewed) {
      res.status(400).json({ message: "You have already reviewed this course" });
      return;
    }

    const review = new Review({
      course: courseId,
      user: userId,
      rating,
      comment,
    });

    await review.save();

    course.reviews.push(review._id);
    await course.save();

    res.status(201).json(review);
  } catch (error: unknown) {
    console.error("Add Review Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getCourseReviews = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params as ReviewCourseParams;
    const reviews = await Review.find({ course: courseId });
    res.status(200).json(reviews);
  } catch (error: unknown) {
    res.status(500).json({ message: "Error fetching reviews" });
  }
};

export const getAllReviews = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const reviews = await Review.find({})
      .populate("user", "name photoUrl role") // Populate user name & photo
      .sort({ reviewedAt: -1 }); // Optional: latest first

    res.status(200).json(reviews);
  } catch (error: unknown) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ message: "Failed to fetch reviews" });
  }
};
