import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./redux/hooks";
import { closeLoginModal } from "./redux/userSlice";
import LoginModal from "./components/LoginModal";

// pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import AllCourses from "./pages/Allcourses";
import ViewCourse from "./pages/ViewCourse";
import ViewLecture from "./pages/ViewLecture";
import SearchWithAi from "./pages/SearchWithAi";
import EnrolledCourse from "./pages/EnrolledCourse";

// admin pages
import Dashboard from "./pages/Admin/DashBoard";
import Courses from "./pages/Admin/Courses";
import CreateCourse from "./pages/Admin/CreateCourse";
import AddCourses from "./pages/Admin/AddCourses";
import CreateLecture from "./pages/Admin/CreateLecture";
import EditLecture from "./pages/Admin/EditLecture";

// hooks
import getCurrentUser from "./customhooks/getCurrentUser";
import getCreatorCourseData from "./customhooks/getCreatorCourseData ";
import useGetCourseData from "./customhooks/useGetCourseData";

export const serverUrl: string =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.MODE === "development"
    ? "http://localhost:8000"
    : "https://virtual-classes-6.onrender.com");

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { userData, isLoginModalOpen } = useAppSelector((state) => state.user);

  // custom hooks
  getCurrentUser();
  getCreatorCourseData();
  useGetCourseData();

  return (
    <>
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => dispatch(closeLoginModal())}
      />
      <Routes>
      {/* public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/signup"
        element={!userData ? <SignUp /> : <Navigate to="/" />}
      />
      <Route path="/forgotpassword" element={<ForgotPassword />} />

      {/* user protected */}
      <Route
        path="/profile"
        element={userData ? <Profile /> : <Navigate to="/signup" />}
      />
      <Route
        path="/editprofile"
        element={userData ? <EditProfile /> : <Navigate to="/signup" />}
      />
      <Route
        path="/allcourses"
        element={userData ? <AllCourses /> : <Navigate to="/signup" />}
      />
      <Route
        path="/viewcourse/:courseId"
        element={userData ? <ViewCourse /> : <Navigate to="/signup" />}
      />
      <Route
        path="/viewlecture/:courseId"
        element={userData ? <ViewLecture /> : <Navigate to="/signup" />}
      />
      <Route
        path="/enrolledcourses"
        element={userData ? <EnrolledCourse /> : <Navigate to="/signup" />}
      />
      <Route
        path="/searchwithai"
        element={userData ? <SearchWithAi /> : <Navigate to="/signup" />}
      />

      {/* educator protected */}
      <Route
        path="/dashboard"
        element={
          userData?.role === "educator" ? (
            <Dashboard />
          ) : (
            <Navigate to="/signup" />
          )
        }
      />
      <Route
        path="/courses"
        element={
          userData?.role === "educator" ? (
            <Courses />
          ) : (
            <Navigate to="/signup" />
          )
        }
      />
      <Route
        path="/createcourses"
        element={
          userData?.role === "educator" ? (
            <CreateCourse />
          ) : (
            <Navigate to="/signup" />
          )
        }
      />
      <Route
        path="/addcourses/:courseId"
        element={
          userData?.role === "educator" ? (
            <AddCourses />
          ) : (
            <Navigate to="/signup" />
          )
        }
      />
      <Route
        path="/createlecture/:courseId"
        element={
          userData?.role === "educator" ? (
            <CreateLecture />
          ) : (
            <Navigate to="/signup" />
          )
        }
      />
      <Route
        path="/editlecture/:courseId/:lectureId"
        element={
          userData?.role === "educator" ? (
            <EditLecture />
          ) : (
            <Navigate to="/signup" />
          )
        }
      />
    </Routes>
    </>
  );
};

export default App;
