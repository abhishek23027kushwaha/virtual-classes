import axios from "axios";
import React, { useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { useNavigate, useParams } from "react-router-dom";
import { serverUrl } from "../../App";
import { setLectureData } from "../../redux/lectureSlice";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import Nav from "../../components/Nav";
import type { ApiErrorResponse, Lecture } from "../../types";

function EditLecture() {
  const [loading, setLoading] = useState(false);
  const [loading1, setLoading1] = useState(false);
  const { courseId, lectureId } = useParams<{
    courseId: string;
    lectureId: string;
  }>();
  const { lectureData } = useAppSelector((state) => state.lecture);
  const dispatch = useAppDispatch();
  const selectedLecture = lectureData.find(
    (lecture) => lecture._id === lectureId
  );
  const [videoUrl, setVideoUrl] = useState<File | null>(null);
  const [lectureTitle, setLectureTitle] = useState(
    selectedLecture?.lectureTitle ?? ""
  );
  const [isPreviewFree, setIsPreviewFree] = useState(
    Boolean(selectedLecture?.isPreviewFree)
  );
  const navigate = useNavigate();

  const editLecture = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append("lectureTitle", lectureTitle);
    if (videoUrl) {
      formData.append("videoUrl", videoUrl);
    }
    formData.append("isPreviewFree", String(isPreviewFree));

    try {
      const result = await axios.post<Lecture>(
        serverUrl + `/api/course/editlecture/${lectureId}`,
        formData,
        { withCredentials: true }
      );
      const updatedList = lectureData.map((l) =>
        l._id === lectureId ? result.data : l
      );
      dispatch(setLectureData(updatedList));
      toast.success("Lecture Updated");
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

  const removeLecture = async () => {
    setLoading1(true);
    try {
      await axios.delete(serverUrl + `/api/course/removelecture/${lectureId}`, {
        withCredentials: true,
      });
      toast.success("Lecture Removed");
      navigate(`/createlecture/${courseId}`);
      setLoading1(false);
    } catch (error: unknown) {
      console.log(error);
      toast.error("Lecture remove error");
      setLoading1(false);
    }
  };

  return (
    <div className="vc-page min-h-screen flex items-center justify-center p-4 pt-[86px] lg:pt-10 pb-12">
      <Nav />
      <div className="w-full max-w-xl vc-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/createlecture/${courseId}`)}
              className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 cursor-pointer transition"
              aria-label="Back to lectures"
            >
              <FaArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="text-xl font-bold text-white">
              Update Your Lecture
            </h2>
          </div>

          <button
            type="button"
            className="px-4 py-2 bg-rose-500/20 text-rose-200 border border-rose-400/30 rounded-xl hover:bg-rose-500/30 transition text-sm font-medium cursor-pointer"
            disabled={loading1}
            onClick={removeLecture}
          >
            {loading1 ? (
              <ClipLoader size={18} color="#fecdd3" />
            ) : (
              "Remove Lecture"
            )}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Title
            </label>
            <input
              type="text"
              className="vc-input w-full p-3 rounded-xl text-sm"
              placeholder={selectedLecture?.lectureTitle}
              onChange={(e) => setLectureTitle(e.target.value)}
              value={lectureTitle}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Video *
            </label>
            <input
              type="file"
              required
              accept="video/*"
              className="vc-input w-full rounded-xl p-2 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#88a4ff] file:text-slate-950 hover:file:bg-[#9db6ff]"
              onChange={(e) => setVideoUrl(e.target.files?.[0] ?? null)}
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              id="isFree"
              type="checkbox"
              checked={isPreviewFree}
              className="accent-[#88a4ff] h-4 w-4 rounded"
              onChange={() => setIsPreviewFree((prev) => !prev)}
            />
            <span className="text-sm text-slate-200">Is this video FREE</span>
          </label>
        </div>

        {loading && (
          <p className="text-xs text-[#88a4ff]">
            Uploading video... Please wait.
          </p>
        )}

        <div className="pt-2">
          <button
            type="button"
            className="w-full bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 py-3 rounded-xl text-sm font-semibold transition cursor-pointer flex items-center justify-center"
            disabled={loading}
            onClick={editLecture}
          >
            {loading ? (
              <ClipLoader size={20} color="#0b1220" />
            ) : (
              "Update Lecture"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditLecture;
