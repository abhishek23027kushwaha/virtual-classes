import React from "react";
import { useAppSelector } from "../redux/hooks";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import Nav from "../components/Nav";

function Profile() {
  const { userData } = useAppSelector((state) => state.user);
  const navigate = useNavigate();

  return (
    <div className="vc-page min-h-screen px-4 pt-[86px] lg:pt-10 pb-12 flex items-center justify-center">
      <Nav />
      <div className="vc-card rounded-3xl p-8 max-w-xl w-full relative">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 transition cursor-pointer"
          aria-label="Back to home"
        >
          <FaArrowLeftLong className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center mt-2">
          {userData?.photoUrl ? (
            <img
              src={userData.photoUrl}
              alt={userData.name}
              className="w-24 h-24 rounded-full object-cover border-2 border-[#88a4ff] shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 rounded-full text-white flex items-center justify-center text-3xl font-bold border-2 border-[#88a4ff] bg-[#141f3a]">
              {userData?.name?.slice(0, 1).toUpperCase()}
            </div>
          )}
          <h2 className="text-2xl font-bold mt-4 text-white">
            {userData?.name}
          </h2>
          <span className="mt-1 px-3 py-0.5 rounded-full text-xs font-medium capitalize bg-[#88a4ff]/15 text-[#9eb5ff] border border-[#88a4ff]/25">
            {userData?.role}
          </span>
        </div>

        <div className="mt-8 space-y-3">
          <div className="p-3.5 rounded-xl bg-[#0d1527]/80 border border-white/10 text-sm flex justify-between gap-4">
            <span className="font-medium text-slate-400">Email</span>
            <span className="text-white truncate">{userData?.email}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0d1527]/80 border border-white/10 text-sm flex justify-between gap-4">
            <span className="font-medium text-slate-400">Bio</span>
            <span className="text-slate-200 text-right">
              {userData?.description || "No bio added yet."}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0d1527]/80 border border-white/10 text-sm flex justify-between gap-4">
            <span className="font-medium text-slate-400">Enrolled Courses</span>
            <span className="font-semibold text-[#88a4ff]">
              {userData?.enrolledCourses?.length ?? 0}
            </span>
          </div>
        </div>

        <div className="mt-7 flex justify-center gap-3">
          <button
            type="button"
            className="px-6 py-2.5 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold text-sm cursor-pointer transition"
            onClick={() => navigate("/editprofile")}
          >
            Edit Profile
          </button>
          <button
            type="button"
            className="px-6 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-slate-100 font-medium text-sm cursor-pointer transition"
            onClick={() => navigate("/enrolledcourses")}
          >
            My Courses
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
