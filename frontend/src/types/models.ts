export type UserRole = "educator" | "student";

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export interface PopulatedCreator {
  _id: string;
  name: string;
  photoUrl?: string;
  description?: string;
}

export interface PopulatedReviewUser {
  _id: string;
  name: string;
  photoUrl?: string;
  role: UserRole;
}

export interface Lecture {
  _id: string;
  lectureTitle: string;
  videoUrl?: string;
  isPreviewFree?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  course: string | Course;
  user: string | PopulatedReviewUser;
  rating: number;
  comment?: string;
  reviewedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Course {
  _id: string;
  title: string;
  subTitle?: string;
  description?: string;
  category: string;
  level?: CourseLevel;
  price?: number;
  thumbnail?: string;
  enrolledStudents: string[];
  lectures: (string | Lecture)[];
  creator?: string | PopulatedCreator;
  isPublished: boolean;
  reviews: (string | Review)[];
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  description?: string;
  role: UserRole;
  photoUrl: string;
  enrolledCourses: (string | Course)[];
  resetOtp?: string;
  otpExpires?: string;
  isOtpVerifed?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
