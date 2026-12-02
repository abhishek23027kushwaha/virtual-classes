import axios from "axios";
import React, { useEffect, useState } from "react";
import { FaArrowLeft, FaEdit } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { serverUrl } from "../../App";
import { ClipLoader } from "react-spinners";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { setLectureData } from "../../redux/lectureSlice";
import Nav from "../../components/Nav";
import type {
  ApiErrorResponse,
  Course,
  CreateLectureResponse,
  Lecture,
} from "../../types";

function CreateLecture() {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();
  const [lectureTitle, setLectureTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();
  const { lectureData } = useAppSelector((state) => state.lecture);

  const createLectureHandler = async () => {
    setLoading(true);
    try {
      const result = await axios.post<CreateLectureResponse>(
        serverUrl + `/api/course/createlecture/${courseId}`,
        { lectureTitle },
        { withCredentials: true }
      );
      dispatch(setLectureData([...lectureData, result.data.lecture]));
      toast.success("Lecture Created");
      setLoading(false);
      setLectureTitle("");
    } catch (error: unknown) {
      console.log(error);
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        toast.error(error.response?.data?.message);
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    const getLecture = async () => {
      try {
        const result = await axios.get<Course>(
          serverUrl + `/api/course/getcourselecture/${courseId}`,
          { withCredentials: true }
        );
        const lectures = (result.data.lectures ?? []).filter(
          (l): l is Lecture => typeof l !== "string"
        );
        dispatch(setLectureData(lectures));
      } catch (error: unknown) {
        console.log(error);
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          toast.error(error.response?.data?.message);
        }
      }
    };
    getLecture();
  }, [courseId, dispatch]);

  return (
    <div className="vc-page min-h-screen flex items-center justify-center p-4 pt-[86px] lg:pt-10 pb-12">
      <Nav />
      <div className="vc-card rounded-3xl w-full max-w-2xl p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white mb-1">
            Let&apos;s Add a Lecture
          </h1>
          <p className="text-sm text-slate-400">
            Enter the title and add your video lectures to enhance your course
            content.
          </p>
        </div>

        <input
          type="text"
          placeholder="e.g. Introduction to MERN Stack"
          className="vc-input w-full rounded-xl p-3 text-sm mb-4"
          onChange={(e) => setLectureTitle(e.target.value)}
          value={lectureTitle}
        />

        <div className="flex flex-wrap gap-3 mb-6">
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-slate-200 text-sm font-medium cursor-pointer transition"
            onClick={() => navigate(`/addcourses/${courseId}`)}
          >
            <FaArrowLeft /> Back to Course
          </button>
          <button
            type="button"
            className="px-5 py-2.5 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold transition-all text-sm shadow cursor-pointer flex items-center justify-center"
            disabled={loading}
            onClick={createLectureHandler}
          >
            {loading ? (
              <ClipLoader size={20} color="#0b1220" />
            ) : (
              "+ Create Lecture"
            )}
          </button>
        </div>

        <div className="space-y-2.5">
          {lectureData.map((lecture, index) => (
            <div
              key={lecture._id || index}
              className="bg-[#0d1527]/85 border border-white/10 rounded-xl flex justify-between items-center p-3.5 text-sm font-medium text-slate-200"
            >
              <span>
                Lecture - {index + 1}: {lecture.lectureTitle}
              </span>
              <FaEdit
                className="text-slate-400 hover:text-[#88a4ff] cursor-pointer transition"
                onClick={() =>
                  navigate(`/editlecture/${courseId}/${lecture._id}`)
                }
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CreateLecture;
