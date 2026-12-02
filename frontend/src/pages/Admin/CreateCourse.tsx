import axios from "axios";
import React, { useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../../App";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import Nav from "../../components/Nav";
import type { ApiErrorResponse, Course } from "../../types";

const CreateCourse: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");

  const CreateCourseHandler = async () => {
    setLoading(true);
    try {
      await axios.post<Course>(
        serverUrl + "/api/course/create",
        { title, category },
        { withCredentials: true }
      );
      toast.success("Course Created");
      navigate("/courses");
      setTitle("");
      setLoading(false);
    } catch (error: unknown) {
      console.log(error);
      setLoading(false);
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        toast.error(error.response?.data?.message);
      }
    }
  };

  return (
    <div className="vc-page min-h-screen flex items-center justify-center px-4 pt-[86px] lg:pt-10 pb-12">
      <Nav />
      <div className="vc-card max-w-xl w-full p-7 rounded-3xl relative">
        <button
          type="button"
          onClick={() => navigate("/courses")}
          className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 cursor-pointer transition"
          aria-label="Back to courses"
        >
          <FaArrowLeftLong className="w-4 h-4" />
        </button>

        <h2 className="text-2xl font-bold mb-6 text-center text-white">
          Create Course
        </h2>

        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Course Title
            </label>
            <input
              type="text"
              placeholder="Enter course title"
              className="vc-input w-full rounded-xl px-4 py-2.5 text-sm"
              onChange={(e) => setTitle(e.target.value)}
              value={title}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Category
            </label>
            <select
              className="vc-input w-full rounded-xl px-4 py-2.5 text-sm"
              onChange={(e) => setCategory(e.target.value)}
              value={category}
            >
              <option value="">Select category</option>
              <option value="App Development">App Development</option>
              <option value="AI/ML">AI/ML</option>
              <option value="AI Tools">AI Tools</option>
              <option value="Data Science">Data Science</option>
              <option value="Data Analytics">Data Analytics</option>
              <option value="Ethical Hacking">Ethical Hacking</option>
              <option value="UI UX Designing">UI UX Designing</option>
              <option value="Web Development">Web Development</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition cursor-pointer flex items-center justify-center"
            disabled={loading}
            onClick={CreateCourseHandler}
          >
            {loading ? <ClipLoader size={22} color="#0b1220" /> : "Create"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateCourse;
