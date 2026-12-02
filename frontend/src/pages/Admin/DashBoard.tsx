import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import img from "../../assets/empty.jpg";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import Nav from "../../components/Nav";
import { useAppSelector } from "../../redux/hooks";

function Dashboard() {
  const navigate = useNavigate();
  const { userData } = useAppSelector((store) => store.user);
  const { creatorCourseData } = useAppSelector((store) => store.course);

  const courseProgressData = creatorCourseData.map((course) => ({
    name: course.title.slice(0, 12) + (course.title.length > 12 ? "..." : ""),
    lectures: course.lectures.length,
  }));

  const enrollData = creatorCourseData.map((course) => ({
    name: course.title.slice(0, 12) + (course.title.length > 12 ? "..." : ""),
    enrolled: course.enrolledStudents.length,
  }));

  const totalEarnings = creatorCourseData.reduce((sum, course) => {
    return sum + (course.price || 0) * course.enrolledStudents.length;
  }, 0);

  return (
    <div className="vc-page min-h-screen px-4 sm:px-6 pt-[86px] lg:pt-10 pb-14">
      <Nav />
      <div className="max-w-6xl mx-auto space-y-8">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-slate-300 hover:text-[#88a4ff] transition cursor-pointer"
        >
          <FaArrowLeftLong className="w-4 h-4" />
          <span className="text-sm font-medium">Back to Home</span>
        </button>

        {/* Welcome Section */}
        <div className="vc-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6">
          <img
            src={userData?.photoUrl || img}
            alt="Educator"
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-[#88a4ff] shadow-lg"
          />

          <div className="text-center md:text-left space-y-2 flex-1">
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#88a4ff]">
              Educator Dashboard
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Welcome, {userData?.name}
            </h1>

            <p className="text-lg font-semibold text-slate-200">
              Total Earning:{" "}
              <span className="text-amber-300 font-bold">
                ₹{totalEarnings.toLocaleString()}
              </span>
            </p>

            {userData?.description && (
              <p className="text-slate-400 text-sm max-w-xl">
                {userData.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate("/courses")}
            className="px-6 py-3 bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold rounded-xl text-sm cursor-pointer transition shrink-0"
          >
            Manage Courses
          </button>
        </div>

        {/* Graph Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="vc-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              Course Progress (Lectures)
            </h2>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={courseProgressData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.1)"
                />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d1527",
                    borderColor: "rgba(255,255,255,0.14)",
                    borderRadius: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Bar
                  dataKey="lectures"
                  fill="#88a4ff"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="vc-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              Student Enrollment
            </h2>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={enrollData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.1)"
                />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d1527",
                    borderColor: "rgba(255,255,255,0.14)",
                    borderRadius: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Bar
                  dataKey="enrolled"
                  fill="#34d399"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
