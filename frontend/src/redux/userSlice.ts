import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../types";

interface UserState {
  userData: User | null;
  isLoginModalOpen: boolean;
}

const initialState: UserState = {
  userData: null,
  isLoginModalOpen: false,
};

const userSlice = createSlice({
  name: "user",
  initialState, //setUserData("ankush")<={payload}
  reducers: {
    setUserData: (state, action: PayloadAction<User | null>) => {
      state.userData = action.payload;
    },
    openLoginModal: (state) => {
      state.isLoginModalOpen = true;
    },
    closeLoginModal: (state) => {
      state.isLoginModalOpen = false;
    },
  },
});

export const { setUserData, openLoginModal, closeLoginModal } =
  userSlice.actions;
export default userSlice.reducer;
