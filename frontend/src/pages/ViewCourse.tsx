import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FaLock, FaPlayCircle, FaStar } from "react-icons/fa";
import img from "../assets/empty.jpg";
import Card from "../components/Card.jsx";
import Nav from "../components/Nav";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setSelectedCourseData } from "@/redux/courseSlice";
import axios from "axios";
import { serverUrl } from "@/App";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import type { Course, Lecture, RazorpayOrderResponse, User } from "@/types";

function ViewCourse() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { courseData, selectedCourseData } = useAppSelector(
    (store) => store.course
  );
  const { userData } = useAppSelector((store) => store.user);

  const [creatorData, setCreatorData] = useState<User | null>(null);
  const [selectedCreatorCourse, setSelectedCreatorCourse] = useState<Course[]>(
    []
  );
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!courseData?.length) return;
    const course = courseData.find((c) => c._id === courseId);
    if (course) {
      dispatch(setSelectedCourseData(course));
    }
  }, [courseData, courseId, dispatch]);

  useEffect(() => {
    if (!userData || !courseId) return;
    const enrolled = userData?.enrolledCourses?.some((c) => {
      const id = typeof c === "string" ? c : c._id;
      return id?.toString() === courseId?.toString();
    });
    setIsEnrolled(!!enrolled);
  }, [userData, courseId]);

  useEffect(() => {
    const getCreator = async () => {
      if (!selectedCourseData?.creator) return;
      try {
        const res = await axios.post<User>(
          `${serverUrl}/api/course/getcreator`,
          { userId: selectedCourseData.creator },
          { withCredentials: true }
        );
        setCreatorData(res.data);
      } catch (err: unknown) {
        console.error("Creator fetch error", err);
      }
    };
    getCreator();
  }, [selectedCourseData]);

  useEffect(() => {
    if (!creatorData?._id || !courseData?.length) return;
    const filtered = courseData.filter(
      (c) => c.creator === creatorData._id && c._id !== courseId
    );
    setSelectedCreatorCourse(filtered);
  }, [creatorData, courseData, courseId]);

  const handleEnrolled = async () => {
    try {
      const order = await axios.post<RazorpayOrderResponse>(
        `${serverUrl}/api/payment/order`,
        { userId: userData?._id, courseId },
        { withCredentials: true }
      );

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.data.amount,
        currency: "INR",
        name: "VIRTUAL COURSES",
        order_id: order.data.id,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await axios.post(
              `${serverUrl}/api/payment/verify`,
              { courseId, userId: userData?._id, ...response },
              { withCredentials: true }
            );
            toast.success("Enrollment Successful");
            setIsEnrolled(true);
          } catch {
            toast.error("Payment verification failed");
          }
        },
      };

      new window.Razorpay(options).open();
    } catch {
      toast.error("Payment failed");
    }
  };

  const handleReview = async () => {
    try {
      setLoading(true);
      await axios.post(
        `${serverUrl}/api/review/givereview`,
        { rating, comment, courseId },
        { withCredentials: true }
      );
      toast.success("Review added");
      setRating(0);
      setComment("");
    } catch {
      toast.error("Review failed");
    } finally {
      setLoading(false);
    }
  };

  const avgRating =
    selectedCourseData?.reviews && selectedCourseData.reviews.length > 0
      ? (
          selectedCourseData.reviews.reduce(
            (sum, r) => sum + (typeof r === "string" ? 0 : r.rating),
            0
          ) / selectedCourseData.reviews.length
        ).toFixed(1)
      : "0.0";

  return (
    <div className="vc-page min-h-screen px-4 md:px-10 pt-[86px] lg:pt-10 pb-14">
      <Nav />
      <div className="max-w-6xl mx-auto vc-card rounded-3xl overflow-hidden p-5 md:p-8 space-y-10">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-1/2">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 mb-4 text-slate-300 hover:text-[#88a4ff] transition-colors cursor-pointer"
            >
              <FaArrowLeftLong />
              <span className="text-sm font-medium">Back to Courses</span>
            </button>
            <div className="aspect-video rounded-2xl overflow-hidden border border-white/12 shadow-lg bg-[#0b1220]">
              <img
                src={selectedCourseData?.thumbnail || img}
                className="w-full h-full object-cover"
                alt={selectedCourseData?.title}
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center space-y-3">
            <span className="inline-block w-fit px-3 py-1 rounded-full text-xs font-medium bg-[#88a4ff]/15 text-[#9eb5ff] border border-[#88a4ff]/25">
              {selectedCourseData?.category}
            </span>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              {selectedCourseData?.title}
            </h1>
            {selectedCourseData?.subTitle && (
              <p className="text-slate-300/85 text-sm md:text-base">
                {selectedCourseData.subTitle}
              </p>
            )}
            <div className="flex items-center gap-4 pt-1">
              <span className="inline-flex items-center gap-1.5 text-amber-400 font-semibold text-sm">
                <FaStar /> {avgRating}
              </span>
              <span className="text-xl font-bold text-white">
                ₹{selectedCourseData?.price ?? 0}
              </span>
            </div>

            <div className="pt-3">
              {!isEnrolled ? (
                <button
                  type="button"
                  className="px-7 py-3 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold transition cursor-pointer"
                  onClick={handleEnrolled}
                >
                  Enroll Now
                </button>
              ) : (
                <button
                  type="button"
                  className="px-7 py-3 rounded-xl bg-emerald-400/20 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-400/30 font-semibold transition cursor-pointer"
                  onClick={() => navigate(`/viewlecture/${courseId}`)}
                >
                  Watch Now
                </button>
              )}
            </div>
          </div>
        </div>

        {/* CURRICULUM */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <h2 className="text-xl font-bold text-white">Course Content</h2>
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="w-full lg:w-2/5 border border-white/10 rounded-2xl p-4 bg-[#0b1326]/75 overflow-y-auto max-h-[400px] space-y-2.5">
              {selectedCourseData?.lectures?.map((lec, i) => {
                if (typeof lec === "string") return null;
                return (
                  <button
                    key={lec._id || i}
                    type="button"
                    disabled={!lec.isPreviewFree}
                    onClick={() =>
                      lec.isPreviewFree && setSelectedLecture(lec)
                    }
                    className={`flex items-center gap-3 w-full p-3.5 border rounded-xl transition-all ${
                      selectedLecture?._id === lec._id
                        ? "bg-[#88a4ff] text-slate-950 border-[#88a4ff] font-semibold"
                        : lec.isPreviewFree
                          ? "bg-white/5 border-white/10 text-slate-100 hover:border-[#88a4ff]/50 cursor-pointer"
                          : "bg-white/[0.03] border-white/5 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex-shrink-0">
                      {lec.isPreviewFree ? (
                        <FaPlayCircle className="text-lg" />
                      ) : (
                        <FaLock className="text-sm" />
                      )}
                    </div>
                    <span className="text-left text-sm line-clamp-1">
                      {lec.lectureTitle}
                    </span>
                    {lec.isPreviewFree && selectedLecture?._id !== lec._id && (
                      <span className="ml-auto text-[11px] bg-[#88a4ff]/20 text-[#9eb5ff] px-2 py-0.5 rounded-full">
                        Free
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="w-full lg:w-3/5">
              <div className="aspect-video bg-[#060a14] rounded-2xl overflow-hidden shadow-xl flex items-center justify-center text-white border border-white/12">
                {selectedLecture?.videoUrl ? (
                  <video
                    src={selectedLecture.videoUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center p-6">
                    <FaPlayCircle className="text-5xl mb-3 mx-auto text-[#88a4ff]/40" />
                    <p className="text-slate-400 text-sm">
                      Select a free preview lecture to start watching
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* REVIEW */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <h3 className="text-lg font-semibold text-white">Write a Review</h3>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <FaStar
                key={s}
                onClick={() => setRating(s)}
                className={`w-5 h-5 cursor-pointer transition ${
                  s <= rating ? "text-amber-400" : "text-slate-600"
                }`}
              />
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your feedback about this course..."
            rows={3}
            className="vc-input rounded-xl w-full p-3 text-sm"
          />
          <button
            type="button"
            onClick={handleReview}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold text-sm cursor-pointer transition"
          >
            {loading ? <ClipLoader size={18} color="#0b1220" /> : "Submit Review"}
          </button>
        </div>

        {/* INSTRUCTOR */}
        {creatorData && (
          <div className="pt-4 border-t border-white/10 flex items-center gap-4">
            <img
              src={creatorData?.photoUrl || img}
              alt={creatorData.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-[#88a4ff]"
            />
            <div>
              <span className="text-xs uppercase tracking-wider text-[#88a4ff]">
                Instructor
              </span>
              <h3 className="text-base font-semibold text-white">
                {creatorData?.name}
              </h3>
              <p className="text-xs text-slate-400">{creatorData?.email}</p>
            </div>
          </div>
        )}

        {/* OTHER COURSES */}
        {selectedCreatorCourse.length > 0 && (
          <div className="pt-4 border-t border-white/10 space-y-4">
            <h3 className="text-lg font-semibold text-white">
              More Courses by Instructor
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedCreatorCourse.map((c) => (
                <Card key={c._id} {...c} id={c._id} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewCourse;
