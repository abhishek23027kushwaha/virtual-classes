import React, { useEffect, useState } from "react";
import Card from "./Card.jsx";
import { useAppSelector } from "../redux/hooks";
import { SiViaplay } from "react-icons/si";
import { useNavigate } from "react-router-dom";
import type { Course } from "../types";

function Cardspage() {
  const [popularCourses, setPopularCourses] = useState<Course[]>([]);
  const { courseData } = useAppSelector((state) => state.course);
  const navigate = useNavigate();

  useEffect(() => {
    if (courseData?.length) {
      setPopularCourses(courseData.slice(0, 6));
    }
  }, [courseData]);

  return (
    <section className="w-full flex flex-col items-center py-16 px-5 sm:px-8 border-t border-white/8">
      <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#88a4ff] mb-2">
        Featured Curriculum
      </span>
      <h2 className="md:text-[42px] text-[28px] font-bold text-center text-white">
        Our Popular <span className="text-[#88a4ff]">Courses</span>
      </h2>

      <p className="lg:w-[50%] md:w-[80%] text-sm sm:text-base text-center mt-4 mb-12 px-4 text-slate-300/80">
        Explore top-rated courses designed to boost your skills, enhance
        careers, and unlock opportunities in tech, AI, business, and beyond.
      </p>

      <div className="w-full max-w-7xl grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-8 justify-items-center">
        {popularCourses.map((item, index) => (
          <Card
            key={item._id || index}
            id={item._id}
            thumbnail={item.thumbnail}
            title={item.title}
            price={item.price}
            category={item.category}
            reviews={item.reviews}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => navigate("/allcourses")}
        className="mt-12 px-7 py-3 bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold rounded-xl text-base flex items-center gap-2.5 transition cursor-pointer shadow-lg shadow-[#88a4ff]/15"
      >
        <span>View all Courses</span>
        <SiViaplay className="w-5 h-5 fill-slate-950" />
      </button>
    </section>
  );
}

export default Cardspage;
