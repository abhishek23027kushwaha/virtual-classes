import type { Request, Response } from "express";
import uploadOnCloudinary, {
  withOptimizedThumbnail,
} from "../config/cloudinary.js";
import Course from "../models/courseModel.js";
import Lecture from "../models/lectureModel.js";
import User from "../models/userModel.js";

interface CreateCourseBody {
  title?: string;
  category?: string;
}

interface EditCourseBody {
  title?: string;
  subTitle?: string;
  description?: string;
  category?: string;
  level?: "Beginner" | "Intermediate" | "Advanced";
  price?: number;
  isPublished?: boolean;
}

interface CourseParams {
  courseId?: string;
}

interface LectureParams {
  lectureId?: string;
}

interface CreateLectureBody {
  lectureTitle?: string;
}

interface EditLectureBody {
  isPreviewFree?: boolean;
  lectureTitle?: string;
}

interface GetCreatorBody {
  userId?: string;
}

// create Courses
export const createCourse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, category } = req.body as CreateCourseBody;
    console.log(title, category);
    if (!title || !category) {
      res.status(400).json({ message: "title and category is required" });
      return;
    }
    const course = await Course.create({
      title,
      category,
      creator: req.userId,
    });

    res.status(201).json(course);
  } catch (error: unknown) {
    res.status(500).json({ message: `Failed to create course ${error}` });
  }
};

export const getPublishedCourses = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const courses = await Course.find({ isPublished: true }).populate(
      "lectures reviews"
    );
    if (!courses) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    res.status(200).json(courses.map(withOptimizedThumbnail));
  } catch (error: unknown) {
    res.status(500).json({ message: `Failed to get All  courses ${error}` });
  }
};

export const getCreatorCourses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const courses = await Course.find({ creator: userId });
    if (!courses) {
      res.status(404).json({ message: "Course not found" });
      return;
    }
    res.status(200).json(courses.map(withOptimizedThumbnail));
  } catch (error: unknown) {
    res
      .status(500)
      .json({ message: `Failed to get creator courses ${error}` });
  }
};

export const editCourse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params as CourseParams;
    const {
      title,
      subTitle,
      description,
      category,
      level,
      price,
      isPublished,
    } = req.body as EditCourseBody;
    let thumbnail: string | null | undefined;
    if (req.file) {
      thumbnail = await uploadOnCloudinary(req.file.path);
    }
    let course = await Course.findById(courseId);
    if (!course) {
      res.status(404).json({ message: "Course not found" });
      return;
    }
    const updateData: EditCourseBody & { thumbnail?: string } = {
      title,
      subTitle,
      description,
      category,
      level,
      price,
      isPublished,
    };
    if (thumbnail) {
      updateData.thumbnail = thumbnail;
    }

    course = await Course.findByIdAndUpdate(courseId, updateData, {
      new: true,
    });
    res.status(201).json(course ? withOptimizedThumbnail(course) : course);
  } catch (error: unknown) {
    res.status(500).json({ message: `Failed to update course ${error}` });
  }
};

export const getCourseById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params as CourseParams;
    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404).json({ message: "Course not found" });
      return;
    }
    res.status(200).json(withOptimizedThumbnail(course));
  } catch (error: unknown) {
    res.status(500).json({ message: `Failed to get course ${error}` });
  }
};

export const removeCourse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params as CourseParams;
    const course = await Course.findById(courseId);

    if (!course) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    await course.deleteOne();
    res.status(200).json({ message: "Course Removed Successfully" });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({ message: `Failed to remove course ${error}` });
  }
};

// create lecture
export const createLecture = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { lectureTitle } = req.body as CreateLectureBody;
    const { courseId } = req.params as CourseParams;

    if (!lectureTitle || !courseId) {
      res.status(400).json({ message: "Lecture Title required" });
      return;
    }
    const lecture = await Lecture.create({ lectureTitle });
    const course = await Course.findById(courseId);
    if (course) {
      course.lectures.push(lecture._id);
    }
    await course!.populate("lectures");
    await course!.save();
    res.status(201).json({ lecture, course });
  } catch (error: unknown) {
    res.status(500).json({ message: `Failed to Create Lecture ${error}` });
  }
};

export const getCourseLecture = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params as CourseParams;
    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404).json({ message: "Course not found" });
      return;
    }
    await course.populate("lectures");
    await course.save();
    res.status(200).json(course);
  } catch (error: unknown) {
    res.status(500).json({ message: `Failed to get Lectures ${error}` });
  }
};

export const editLecture = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { lectureId } = req.params as LectureParams;
    const { isPreviewFree, lectureTitle } = req.body as EditLectureBody;
    const lecture = await Lecture.findById(lectureId);
    if (!lecture) {
      res.status(404).json({ message: "Lecture not found" });
      return;
    }
    let videoUrl: string | null;
    if (req.file) {
      videoUrl = await uploadOnCloudinary(req.file.path);
      lecture.videoUrl = videoUrl as string | undefined;
    }
    if (lectureTitle) {
      lecture.lectureTitle = lectureTitle;
    }
    lecture.isPreviewFree = isPreviewFree;

    await lecture.save();
    res.status(200).json(lecture);
  } catch (error: unknown) {
    res.status(500).json({ message: `Failed to edit Lectures ${error}` });
  }
};

export const removeLecture = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { lectureId } = req.params as LectureParams;
    const lecture = await Lecture.findByIdAndDelete(lectureId);
    if (!lecture) {
      res.status(404).json({ message: "Lecture not found" });
      return;
    }
    // remove the lecture from associated course
    await Course.updateOne(
      { lectures: lectureId },
      { $pull: { lectures: lectureId } }
    );
    res.status(200).json({ message: "Lecture Remove Successfully" });
  } catch (error: unknown) {
    res.status(500).json({ message: `Failed to remove Lectures ${error}` });
  }
};

// get Creator data
export const getCreatorById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { userId } = req.body as GetCreatorBody;

    const user = await User.findById(userId).select("-password"); // Exclude password

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json(user);
  } catch (error: unknown) {
    console.error("Error fetching user by ID:", error);
    res.status(500).json({ message: "get Creator error" });
  }
};

export const getSingleCourse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params as CourseParams;

    const course = await Course.findById(courseId).populate(
      "creator",
      "name photoUrl description"
    );

    res.status(200).json(course ? withOptimizedThumbnail(course) : course);
  } catch (error: unknown) {
    res.status(500).json({ message: "Server error" });
  }
};
