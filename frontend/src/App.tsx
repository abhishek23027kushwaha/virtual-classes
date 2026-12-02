import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./redux/hooks";
import { closeLoginModal } from "./redux/userSlice";
import LoginModal from "./components/LoginModal";
import Sidebar from "./components/Sidebar";

// pages
import Home from "./pages/Home";
import Login from "./pages/Login";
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
      <Sidebar />
      <div className="vc-with-sidebar min-h-screen bg-[#0a1226]">
        <Routes>
      {/* public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Navigate to="/login" />} />
      <Route path="/forgotpassword" element={<ForgotPassword />} />

      {/* user protected */}
      <Route
        path="/profile"
        element={userData ? <Profile /> : <Navigate to="/login" />}
      />
      <Route
        path="/editprofile"
        element={userData ? <EditProfile /> : <Navigate to="/login" />}
      />
      <Route
        path="/allcourses"
        element={userData ? <AllCourses /> : <Navigate to="/login" />}
      />
      <Route
        path="/viewcourse/:courseId"
        element={userData ? <ViewCourse /> : <Navigate to="/login" />}
      />
      <Route
        path="/viewlecture/:courseId"
        element={userData ? <ViewLecture /> : <Navigate to="/login" />}
      />
      <Route
        path="/enrolledcourses"
        element={userData ? <EnrolledCourse /> : <Navigate to="/login" />}
      />
      <Route
        path="/searchwithai"
        element={userData ? <SearchWithAi /> : <Navigate to="/login" />}
      />

      {/* educator protected */}
      <Route
        path="/dashboard"
        element={
          userData?.role === "educator" ? (
            <Dashboard />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/courses"
        element={
          userData?.role === "educator" ? (
            <Courses />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/createcourses"
        element={
          userData?.role === "educator" ? (
            <CreateCourse />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/addcourses/:courseId"
        element={
          userData?.role === "educator" ? (
            <AddCourses />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/createlecture/:courseId"
        element={
          userData?.role === "educator" ? (
            <CreateLecture />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/editlecture/:courseId/:lectureId"
        element={
          userData?.role === "educator" ? (
            <EditLecture />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
        </Routes>
      </div>
    </>
  );
};

export default App;
