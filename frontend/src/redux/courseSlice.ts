import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Course } from "../types";

interface CourseState {
  creatorCourseData: Course[];
  courseData: Course[];
  selectedCourseData: Course | null;
}

const initialState: CourseState = {
  creatorCourseData: [],
  courseData: [],
  selectedCourseData: null,
};

const courseSlice = createSlice({
  name: "course",
  initialState,
  reducers: {
    setCreatorCourseData: (state, action: PayloadAction<Course[]>) => {
      state.creatorCourseData = action.payload;
    },
    setCourseData: (state, action: PayloadAction<Course[]>) => {
      state.courseData = action.payload;
    },
    setSelectedCourseData: (state, action: PayloadAction<Course | null>) => {
      state.selectedCourseData = action.payload;
    },
  },
});

export const { setCreatorCourseData, setCourseData, setSelectedCourseData } =
  courseSlice.actions;
export default courseSlice.reducer;
