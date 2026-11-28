import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Review } from "../types";

interface ReviewState {
  allReview: Review[] | null;
}

const initialState: ReviewState = {
  allReview: null,
};

const reviewSlice = createSlice({
  name: "review",
  initialState, //setUserData("ankush")<={payload}
  reducers: {
    setAllReview: (state, action: PayloadAction<Review[] | null>) => {
      state.allReview = action.payload;
    },
  },
});

export const { setAllReview } = reviewSlice.actions;
export default reviewSlice.reducer;
