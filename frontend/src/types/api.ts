import type { Course, Lecture } from "./models";

export interface ApiMessageResponse {
  message: string;
}

export interface ApiErrorResponse {
  message?: string;
}

export interface CreateLectureResponse {
  lecture: Lecture;
  course: Course;
}

export interface RazorpayOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid?: number;
  amount_due?: number;
  currency: string;
  receipt?: string;
  status: string;
  created_at?: number;
}
