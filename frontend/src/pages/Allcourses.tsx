import React, { useEffect, useState } from "react";
import Card from "../components/Card.jsx";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import Nav from "../components/Nav";
import ai from "../assets/SearchAi.png";
import { useAppSelector } from "../redux/hooks";
import type { Course } from "../types";

const COURSE_CATEGORIES = [
  "App Development",
  "AI/ML",
  "AI Tools",
  "Data Science",
  "Data Analytics",
  "Ethical Hacking",
  "UI UX Designing",
  "Web Development",
  "Others",
];

function AllCourses() {
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);
  const [category, setCategory] = useState<string[]>([]);
  const [filterCourses, setFilterCourses] = useState<Course[]>([]);

  const navigate = useNavigate();
  const { courseData } = useAppSelector((state) => state.course);

  const toggleCategory = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCategory((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };

  useEffect(() => {
    let courseCopy = [...courseData];
    if (category.length > 0) {
      courseCopy = courseCopy.filter((item) =>
        category.includes(item.category)
      );
    }
    setFilterCourses(courseCopy);
  }, [category, courseData]);

  return (
    <div className="vc-page min-h-screen">
      <Nav />

      <button
        type="button"
        onClick={() => setIsSidebarVisible((prev) => !prev)}
        className="fixed top-[84px] left-4 z-30 md:hidden bg-[#88a4ff] text-slate-950 font-semibold px-4 py-2 rounded-xl shadow-lg"
      >
        {isSidebarVisible ? "Close Filters" : "Filters"}
      </button>

      <div className="flex pt-[84px] lg:pt-10 max-w-7xl mx-auto px-4 sm:px-6 pb-14 gap-6">
        <aside
          className={`fixed md:sticky top-[66px] lg:top-8 left-0 h-[calc(100vh-66px)] lg:h-fit w-[265px] vc-card md:rounded-2xl p-5 transform transition-transform duration-300 z-20 shrink-0 ${
            isSidebarVisible ? "translate-x-0" : "-translate-x-full"
          } md:translate-x-0 bg-[#0d152a]/95`}
        >
          <div className="flex items-center gap-3 mb-6">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="p-2 rounded-lg bg-white/8 hover:bg-white/15 text-slate-200 cursor-pointer transition"
              aria-label="Back to home"
            >
              <FaArrowLeftLong />
            </button>
            <h2 className="text-lg font-semibold text-white">Filter Courses</h2>
          </div>

          <button
            type="button"
            onClick={() => navigate("/searchwithai")}
            className="w-full mb-6 flex items-center justify-center gap-2 bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold transition px-3 py-2.5 rounded-xl cursor-pointer"
          >
            <span>Search with AI</span>
            <img src={ai} className="w-5 h-5 rounded-full" alt="AI" />
          </button>

          <div className="space-y-3 text-sm">
            {COURSE_CATEGORIES.map((item) => (
              <label
                key={item}
                className="flex items-center gap-3 cursor-pointer text-slate-300 hover:text-white transition"
              >
                <input
                  type="checkbox"
                  value={item}
                  checked={category.includes(item)}
                  onChange={toggleCategory}
                  className="w-4 h-4 accent-[#88a4ff] rounded cursor-pointer"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </aside>

        <main className="flex-1 pt-8 md:pt-0">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              All <span className="text-[#88a4ff]">Courses</span>
            </h1>
            <span className="text-xs sm:text-sm text-slate-400">
              {filterCourses?.length ?? 0} courses
            </span>
          </div>

          {filterCourses?.length === 0 ? (
            <div className="vc-card rounded-2xl text-center text-slate-400 py-20">
              No courses found matching selected filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filterCourses.map((item, index) => (
                <Card
                  key={item._id || index}
                  thumbnail={item.thumbnail}
                  title={item.title}
                  price={item.price}
                  category={item.category}
                  id={item._id}
                  reviews={item.reviews}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AllCourses;
