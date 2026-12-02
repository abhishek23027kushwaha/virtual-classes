import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.jpg";
import { useAppDispatch } from "../redux/hooks";
import { openLoginModal } from "../redux/userSlice";

const Footer: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  return (
    <footer className="bg-[#060b17] border-t border-white/10 text-slate-300 py-12 px-6">
      <div className="max-w-7xl mx-auto flex lg:items-start items-start justify-between gap-10 flex-col lg:flex-row">
        <div className="lg:w-[40%] w-full">
          <div className="flex items-center gap-3 mb-3">
            <img
              src={logo}
              alt="Virtual Courses"
              className="h-10 w-10 object-cover border border-white/20 rounded-xl"
            />
            <h2 className="text-xl font-bold text-white">
              Virtual <span className="text-[#88a4ff]">Courses</span>
            </h2>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
            Modern learning platform to help you stay consistent with daily
            goals, structured video lessons, and mentor support.
          </p>
        </div>

        <div className="lg:w-[25%] w-full">
          <h3 className="text-white font-semibold mb-3">Quick Links</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li
              className="hover:text-[#88a4ff] cursor-pointer transition"
              onClick={() => navigate("/")}
            >
              Home
            </li>
            <li
              className="hover:text-[#88a4ff] cursor-pointer transition"
              onClick={() => navigate("/allcourses")}
            >
              Courses
            </li>
            <li
              className="hover:text-[#88a4ff] cursor-pointer transition"
              onClick={() => dispatch(openLoginModal())}
            >
              Login
            </li>
            <li
              className="hover:text-[#88a4ff] cursor-pointer transition"
              onClick={() => navigate("/profile")}
            >
              My Profile
            </li>
          </ul>
        </div>

        <div className="lg:w-[25%] w-full">
          <h3 className="text-white font-semibold mb-3">Explore Categories</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li
              className="hover:text-[#88a4ff] cursor-pointer transition"
              onClick={() => navigate("/allcourses")}
            >
              Web Development
            </li>
            <li
              className="hover:text-[#88a4ff] cursor-pointer transition"
              onClick={() => navigate("/allcourses")}
            >
              AI / ML
            </li>
            <li
              className="hover:text-[#88a4ff] cursor-pointer transition"
              onClick={() => navigate("/allcourses")}
            >
              Data Science
            </li>
            <li
              className="hover:text-[#88a4ff] cursor-pointer transition"
              onClick={() => navigate("/allcourses")}
            >
              UI / UX Design
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-white/10 mt-10 pt-6 text-sm text-center text-slate-500">
        &copy; {new Date().getFullYear()} Virtual Classes. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
