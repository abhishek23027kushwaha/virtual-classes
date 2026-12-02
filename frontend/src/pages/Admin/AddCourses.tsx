import React, { useEffect, useRef, useState } from "react";
import img from "../../assets/empty.jpg";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import { serverUrl } from "../../App";
import { MdEdit } from "react-icons/md";
import axios from "axios";
import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { ClipLoader } from "react-spinners";
import { setCourseData } from "../../redux/courseSlice";
import Nav from "../../components/Nav";
import type { ApiErrorResponse, Course } from "../../types";

function AddCourses() {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [price, setPrice] = useState<string | number>("");
  const [isPublished, setIsPublished] = useState(false);
  const thumb = useRef<HTMLInputElement | null>(null);
  const [frontendImage, setFrontendImage] = useState<string | undefined>(
    undefined
  );
  const [backendImage, setBackendImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();
  const { courseData } = useAppSelector((state) => state.course);

  useEffect(() => {
    const getCourseById = async () => {
      try {
        const result = await axios.get<Course>(
          serverUrl + `/api/course/getcourse/${courseId}`,
          { withCredentials: true }
        );
        setSelectedCourse(result.data);
      } catch (error: unknown) {
        console.log(error);
      }
    };
    getCourseById();
  }, [courseId]);

  useEffect(() => {
    if (selectedCourse) {
      setTitle(selectedCourse.title || "");
      setSubTitle(selectedCourse.subTitle || "");
      setDescription(selectedCourse.description || "");
      setCategory(selectedCourse.category || "");
      setLevel(selectedCourse.level || "");
      setPrice(selectedCourse.price || "");
      setFrontendImage(selectedCourse.thumbnail || img);
      setIsPublished(selectedCourse?.isPublished);
    }
  }, [selectedCourse]);

  const handleThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackendImage(file);
    setFrontendImage(URL.createObjectURL(file));
  };

  const editCourseHandler = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("subTitle", subTitle);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("level", level);
    formData.append("price", String(price));
    if (backendImage) {
      formData.append("thumbnail", backendImage);
    }
    formData.append("isPublished", String(isPublished));

    try {
      const result = await axios.post<Course>(
        `${serverUrl}/api/course/editcourse/${courseId}`,
        formData,
        { withCredentials: true }
      );

      const updatedCourse = result.data;
      if (updatedCourse.isPublished) {
        const updatedCourses = courseData.map((c) =>
          c._id === courseId ? updatedCourse : c
        );
        if (!courseData.some((c) => c._id === courseId)) {
          updatedCourses.push(updatedCourse);
        }
        dispatch(setCourseData(updatedCourses));
      } else {
        const filteredCourses = courseData.filter((c) => c._id !== courseId);
        dispatch(setCourseData(filteredCourses));
      }

      navigate("/courses");
      toast.success("Course Updated");
    } catch (error: unknown) {
      console.log(error);
      const message = axios.isAxiosError<ApiErrorResponse>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const removeCourse = async () => {
    setLoading(true);
    try {
      await axios.delete(serverUrl + `/api/course/removecourse/${courseId}`, {
        withCredentials: true,
      });
      toast.success("Course Deleted");
      const filteredCourses = courseData.filter((c) => c._id !== courseId);
      dispatch(setCourseData(filteredCourses));
      navigate("/courses");
      setLoading(false);
    } catch (error: unknown) {
      console.log(error);
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        toast.error(error.response?.data?.message);
      }
      setLoading(false);
    }
  };

  return (
    <div className="vc-page min-h-screen px-4 sm:px-6 pt-[86px] lg:pt-10 pb-14">
      <Nav />
      <div className="max-w-5xl mx-auto vc-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/courses")}
              className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 cursor-pointer transition"
              aria-label="Back to courses"
            >
              <FaArrowLeftLong className="w-4 h-4" />
            </button>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Edit Course Details
            </h2>
          </div>
          <button
            type="button"
            className="bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold px-4 py-2.5 rounded-xl text-sm cursor-pointer transition"
            onClick={() => navigate(`/createlecture/${selectedCourse?._id}`)}
          >
            Go to Lectures Page
          </button>
        </div>

        <div className="bg-[#0b1326]/75 border border-white/10 p-5 sm:p-6 rounded-2xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-white">
              Basic Course Information
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {!isPublished ? (
                <button
                  type="button"
                  className="bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/25 px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition"
                  onClick={() => setIsPublished(true)}
                >
                  Click to Publish
                </button>
              ) : (
                <button
                  type="button"
                  className="bg-amber-500/15 text-amber-300 border border-amber-400/30 hover:bg-amber-500/25 px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition"
                  onClick={() => setIsPublished(false)}
                >
                  Click to UnPublish
                </button>
              )}
              <button
                type="button"
                className="bg-rose-500/20 text-rose-200 border border-rose-400/30 hover:bg-rose-500/30 px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition"
                disabled={loading}
                onClick={removeCourse}
              >
                {loading ? (
                  <ClipLoader size={18} color="#fecdd3" />
                ) : (
                  "Remove Course"
                )}
              </button>
            </div>
          </div>

          <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Title
              </label>
              <input
                type="text"
                placeholder="Course Title"
                className="vc-input w-full px-4 py-2.5 rounded-xl text-sm"
                onChange={(e) => setTitle(e.target.value)}
                value={title}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Subtitle
              </label>
              <input
                type="text"
                placeholder="Subtitle"
                className="vc-input w-full px-4 py-2.5 rounded-xl text-sm"
                onChange={(e) => setSubTitle(e.target.value)}
                value={subTitle}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Description
              </label>
              <textarea
                placeholder="Course description"
                className="vc-input w-full px-4 py-2.5 rounded-xl h-24 resize-none text-sm"
                onChange={(e) => setDescription(e.target.value)}
                value={description}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Category
                </label>
                <select
                  className="vc-input w-full px-4 py-2.5 rounded-xl text-sm"
                  onChange={(e) => setCategory(e.target.value)}
                  value={category}
                >
                  <option value="">Select Category</option>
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

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Course Level
                </label>
                <select
                  className="vc-input w-full px-4 py-2.5 rounded-xl text-sm"
                  onChange={(e) => setLevel(e.target.value)}
                  value={level}
                >
                  <option value="">Select Level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Price (INR)
                </label>
                <input
                  type="number"
                  placeholder="₹"
                  className="vc-input w-full px-4 py-2.5 rounded-xl text-sm"
                  onChange={(e) => setPrice(e.target.value)}
                  value={price}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Course Thumbnail
              </label>
              <input
                type="file"
                ref={thumb}
                hidden
                onChange={handleThumbnail}
                accept="image/*"
              />
              <div
                onClick={() => thumb.current?.click()}
                className="relative w-[300px] max-w-full h-[170px] rounded-xl overflow-hidden border border-white/15 cursor-pointer group"
              >
                <img
                  src={frontendImage || img}
                  alt="Course thumbnail"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 right-2.5 p-2 rounded-lg bg-slate-950/75 text-white border border-white/15 group-hover:bg-[#88a4ff] group-hover:text-slate-950 transition">
                  <MdEdit className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                className="bg-white/8 hover:bg-white/15 text-slate-200 border border-white/15 cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium transition"
                onClick={() => navigate("/courses")}
              >
                Cancel
              </button>
              <button
                type="button"
                className="bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold px-7 py-2.5 rounded-xl text-sm cursor-pointer transition flex items-center justify-center"
                disabled={loading}
                onClick={editCourseHandler}
              >
                {loading ? <ClipLoader size={20} color="#0b1220" /> : "Save"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddCourses;
