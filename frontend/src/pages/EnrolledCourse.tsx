import React from "react";
import { useAppSelector } from "../redux/hooks";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import Nav from "../components/Nav";
import emptyImg from "../assets/empty.jpg";

function EnrolledCourse() {
  const navigate = useNavigate();
  const { userData } = useAppSelector((state) => state.user);

  return (
    <div className="vc-page min-h-screen">
      <Nav />
      <div className="max-w-6xl mx-auto px-4 md:px-10 pt-[86px] lg:pt-10 pb-14 space-y-8">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-slate-300 hover:text-[#88a4ff] transition-colors cursor-pointer"
        >
          <FaArrowLeftLong />
          <span className="text-sm font-medium">Back to Home</span>
        </button>

        <div>
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#88a4ff]">
            Your Library
          </span>
          <h1 className="mt-1 text-3xl md:text-4xl font-bold text-white tracking-tight">
            My Enrolled Courses
          </h1>
        </div>

        {!userData?.enrolledCourses || userData.enrolledCourses.length === 0 ? (
          <div className="vc-card rounded-2xl border-dashed border-white/15 text-center py-20 px-6">
            <p className="text-slate-300 mb-5">
              You haven&apos;t enrolled in any course yet.
            </p>
            <button
              type="button"
              onClick={() => navigate("/allcourses")}
              className="px-6 py-2.5 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold text-sm cursor-pointer transition"
            >
              Browse Courses
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {userData.enrolledCourses.map((course) => {
              if (typeof course === "string") return null;
              return (
                <div
                  key={course._id}
                  className="vc-card rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#88a4ff]/45 transition"
                >
                  <div>
                    <img
                      src={course.thumbnail || emptyImg}
                      alt={course.title}
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#88a4ff]/15 text-[#9eb5ff] border border-[#88a4ff]/25">
                        {course.category}
                      </span>
                      <h2 className="mt-2 text-base font-semibold text-white line-clamp-2">
                        {course.title}
                      </h2>
                      {course.level && (
                        <p className="mt-1 text-xs text-slate-400">
                          {course.level}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    <button
                      type="button"
                      className="w-full py-2.5 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold text-sm transition cursor-pointer"
                      onClick={() => navigate(`/viewlecture/${course._id}`)}
                    >
                      Watch Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default EnrolledCourse;
