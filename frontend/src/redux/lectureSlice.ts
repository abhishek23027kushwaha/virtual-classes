import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Lecture } from "../types";

interface LectureState {
  lectureData: Lecture[];
}

const initialState: LectureState = {
  lectureData: [],
};

const lectureSlice = createSlice({
  name: "lecture",
  initialState,
  reducers: {
    setLectureData: (state, action: PayloadAction<Lecture[]>) => {
      state.lectureData = action.payload;
    },
  },
});

export const { setLectureData } = lectureSlice.actions;
export default lectureSlice.reducer;
