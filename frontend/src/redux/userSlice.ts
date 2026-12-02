import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../types";

interface UserState {
  userData: User | null;
  isLoginModalOpen: boolean;
  isSidebarCollapsed: boolean;
  isMobileSidebarOpen: boolean;
}

const initialState: UserState = {
  userData: null,
  isLoginModalOpen: false,
  isSidebarCollapsed: false,
  isMobileSidebarOpen: false,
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
    toggleSidebarCollapsed: (state) => {
      state.isSidebarCollapsed = !state.isSidebarCollapsed;
    },
    openMobileSidebar: (state) => {
      state.isMobileSidebarOpen = true;
    },
    closeMobileSidebar: (state) => {
      state.isMobileSidebarOpen = false;
    },
  },
});

export const {
  setUserData,
  openLoginModal,
  closeLoginModal,
  toggleSidebarCollapsed,
  openMobileSidebar,
  closeMobileSidebar,
} = userSlice.actions;
export default userSlice.reducer;
