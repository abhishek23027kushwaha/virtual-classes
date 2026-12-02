import React, { useEffect } from "react";
import { FaEdit } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import axios from "axios";
import { serverUrl } from "../../App";
import { toast } from "react-toastify";
import { setCreatorCourseData } from "../../redux/courseSlice";
import img1 from "../../assets/empty.jpg";
import { FaArrowLeftLong } from "react-icons/fa6";
import Nav from "../../components/Nav";
import type { ApiErrorResponse, Course } from "../../types";

function Courses() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { creatorCourseData } = useAppSelector((state) => state.course);

  useEffect(() => {
    const getCreatorData = async () => {
      try {
        const result = await axios.get<Course[]>(
          serverUrl + "/api/course/getcreatorcourses",
          { withCredentials: true }
        );
        await dispatch(setCreatorCourseData(result.data));
      } catch (error: unknown) {
        console.log(error);
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          toast.error(error.response?.data?.message);
        }
      }
    };
    getCreatorData();
  }, [dispatch]);

  return (
    <div className="vc-page min-h-screen px-4 sm:px-6 pt-[86px] lg:pt-10 pb-14">
      <Nav />
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 cursor-pointer transition"
              aria-label="Back to dashboard"
            >
              <FaArrowLeftLong className="w-4 h-4" />
            </button>
            <h1 className="text-2xl font-bold text-white">Your Courses</h1>
          </div>

          <button
            type="button"
            className="bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold px-5 py-2.5 rounded-xl text-sm transition cursor-pointer"
            onClick={() => navigate("/createcourses")}
          >
            + Create Course
          </button>
        </div>

        <div className="hidden md:block vc-card rounded-2xl p-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-white/10 text-slate-400">
              <tr>
                <th className="text-left py-3 px-4 font-medium">Course</th>
                <th className="text-left py-3 px-4 font-medium">Price</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-left py-3 px-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {creatorCourseData?.map((course, index) => (
                <tr
                  key={course._id || index}
                  className="border-b border-white/8 hover:bg-white/[0.03] transition"
                >
                  <td className="py-3.5 px-4 flex items-center gap-4">
                    <img
                      src={course?.thumbnail || img1}
                      alt={course?.title}
                      className="w-24 h-14 object-cover rounded-lg border border-white/10"
                    />
                    <span className="font-medium text-white">
                      {course?.title}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-200">
                    {course?.price ? `₹${course.price}` : "₹ NA"}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        course?.isPublished
                          ? "text-emerald-300 bg-emerald-500/15 border border-emerald-400/25"
                          : "text-rose-300 bg-rose-500/15 border border-rose-400/25"
                      }`}
                    >
                      {course?.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => navigate(`/addcourses/${course?._id}`)}
                      className="p-2 rounded-lg bg-white/8 hover:bg-[#88a4ff]/20 text-slate-200 hover:text-[#88a4ff] cursor-pointer transition"
                      aria-label="Edit course"
                    >
                      <FaEdit />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-center text-xs text-slate-500 mt-5">
            A list of your created courses.
          </p>
        </div>

        <div className="md:hidden space-y-4">
          {creatorCourseData?.map((course, index) => (
            <div
              key={course._id || index}
              className="vc-card rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex gap-4 items-center">
                <img
                  src={course?.thumbnail || img1}
                  alt={course?.title}
                  className="w-16 h-16 rounded-xl object-cover border border-white/10"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-sm text-white truncate">
                    {course?.title}
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    {course?.price ? `₹${course.price}` : "₹ NA"}
                  </p>
                </div>
                <FaEdit
                  className="text-slate-300 hover:text-[#88a4ff] cursor-pointer shrink-0"
                  onClick={() => navigate(`/addcourses/${course?._id}`)}
                />
              </div>
              <span
                className={`w-fit px-3 py-1 text-xs rounded-full font-medium ${
                  course?.isPublished
                    ? "text-emerald-300 bg-emerald-500/15 border border-emerald-400/25"
                    : "text-rose-300 bg-rose-500/15 border border-rose-400/25"
                }`}
              >
                {course?.isPublished ? "Published" : "Draft"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Courses;
