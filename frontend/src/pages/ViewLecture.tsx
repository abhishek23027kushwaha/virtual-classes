import React, { useEffect, useState } from "react";
import { useAppSelector } from "../redux/hooks";
import { useNavigate, useParams } from "react-router-dom";
import { FaPlayCircle } from "react-icons/fa";
import { FaArrowLeftLong } from "react-icons/fa6";
import Nav from "../components/Nav";
import emptyImg from "../assets/empty.jpg";
import type { Lecture } from "../types";
import {
  addStudySeconds,
  readLearningProgress,
  recordLectureVisit,
} from "../utils/learningProgress";

function ViewLecture() {
  const { courseId } = useParams<{ courseId: string }>();
  const { courseData } = useAppSelector((state) => state.course);
  const { userData } = useAppSelector((state) => state.user);
  const selectedCourse = courseData?.find((course) => course._id === courseId);

  const firstLecture = selectedCourse?.lectures?.[0];
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(() => {
    if (!selectedCourse?.lectures?.length) return null;
    if (courseId) {
      const saved = readLearningProgress(userData?._id).courseProgress[courseId];
      if (saved?.lastLectureId) {
        const match = selectedCourse.lectures.find(
          (l): l is Lecture =>
            typeof l !== "string" && l._id === saved.lastLectureId
        );
        if (match) return match;
      }
    }
    return firstLecture && typeof firstLecture !== "string" ? firstLecture : null;
  });
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!courseId || !selectedLecture?._id || !selectedCourse?.lectures) return;
    const idx = selectedCourse.lectures.findIndex(
      (l) => typeof l !== "string" && l._id === selectedLecture._id
    );
    recordLectureVisit(
      userData?._id,
      courseId,
      selectedLecture._id,
      idx >= 0 ? idx : 0
    );
  }, [courseId, selectedLecture?._id, selectedCourse?.lectures, userData?._id]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      addStudySeconds(userData?._id, 5);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPlaying, userData?._id]);

  const navigate = useNavigate();
  const creatorId =
    typeof selectedCourse?.creator === "string"
      ? selectedCourse.creator
      : selectedCourse?.creator?._id;
  const courseCreator = userData?._id === creatorId ? userData : null;

  return (
    <div className="vc-page min-h-screen px-4 md:px-8 pt-[86px] lg:pt-8 pb-12">
      <Nav />
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-3/4 vc-card rounded-3xl overflow-hidden">
          <div className="p-6 md:p-8 border-b border-white/10">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 mb-4 text-slate-300 hover:text-[#88a4ff] transition-colors cursor-pointer"
            >
              <FaArrowLeftLong />
              <span className="text-sm font-medium">Back</span>
            </button>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              {selectedCourse?.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {selectedCourse?.category && (
                <span className="px-3 py-1 bg-[#88a4ff]/15 text-[#9eb5ff] border border-[#88a4ff]/25 rounded-full text-xs font-semibold uppercase tracking-wider">
                  {selectedCourse.category}
                </span>
              )}
              {selectedCourse?.level && (
                <span className="px-3 py-1 bg-amber-500/15 text-amber-300 border border-amber-400/25 rounded-full text-xs font-semibold uppercase tracking-wider">
                  {selectedCourse.level}
                </span>
              )}
            </div>
          </div>

          <div className="p-4 md:p-8">
            <div className="aspect-video bg-[#060a14] rounded-2xl overflow-hidden shadow-2xl border border-white/12">
              {selectedLecture?.videoUrl ? (
                <video
                  src={selectedLecture.videoUrl}
                  controls
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-full object-contain"
                  crossOrigin="anonymous"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <FaPlayCircle size={60} className="mb-4 text-[#88a4ff]/40" />
                  <p className="font-medium text-sm">
                    Select a lecture to start watching
                  </p>
                </div>
              )}
            </div>

            {selectedLecture?.lectureTitle && (
              <div className="mt-6">
                <h2 className="text-xl font-bold text-white">
                  {selectedLecture.lectureTitle}
                </h2>
              </div>
            )}
          </div>
        </div>

        <div className="w-full lg:w-1/4 flex flex-col gap-6">
          <div className="vc-card rounded-3xl p-6 h-fit max-h-[calc(100vh-8rem)] flex flex-col">
            <h2 className="text-lg font-bold mb-5 text-white">Course Content</h2>
            <div className="flex flex-col gap-2.5 overflow-y-auto pr-1">
              {selectedCourse?.lectures && selectedCourse.lectures.length > 0 ? (
                selectedCourse.lectures.map((lecture, index) => {
                  if (typeof lecture === "string") return null;
                  const active = selectedLecture?._id === lecture._id;
                  return (
                    <button
                      key={lecture._id || index}
                      type="button"
                      onClick={() => setSelectedLecture(lecture)}
                      className={`flex items-center justify-between p-3 rounded-xl border transition text-left cursor-pointer ${
                        active
                          ? "bg-[#88a4ff] border-[#88a4ff] text-slate-950 font-semibold"
                          : "bg-white/5 border-white/10 text-slate-200 hover:border-[#88a4ff]/40"
                      }`}
                    >
                      <span className="text-sm line-clamp-1 pr-2">
                        {lecture.lectureTitle}
                      </span>
                      <FaPlayCircle
                        className={`text-lg shrink-0 ${
                          active ? "text-slate-950" : "text-[#88a4ff]"
                        }`}
                      />
                    </button>
                  );
                })
              ) : (
                <p className="text-slate-400 text-sm">No lectures available.</p>
              )}
            </div>

            {courseCreator && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#88a4ff] mb-3">
                  Instructor
                </h3>
                <div className="flex items-center gap-3">
                  <img
                    src={courseCreator.photoUrl || emptyImg}
                    alt={courseCreator.name}
                    className="w-12 h-12 rounded-full object-cover border border-[#88a4ff]"
                  />
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      {courseCreator.name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {courseCreator.description || "Instructor"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewLecture;
