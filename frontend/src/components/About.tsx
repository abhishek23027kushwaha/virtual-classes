import React from "react";
import about from "../assets/about.jpg";
import VideoPlayer from "./VideoPlayer";
import { TfiLayoutLineSolid } from "react-icons/tfi";
import { BiSolidBadgeCheck } from "react-icons/bi";

const FEATURES = [
  "Simplified Learning",
  "Expert Trainers",
  "Practical Experience",
  "Lifetime Access",
];

function About() {
  return (
    <section className="w-full py-16 px-5 sm:px-8 lg:px-14 border-t border-white/8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
        <div className="lg:col-span-5 flex items-center justify-center relative">
          <div className="relative rounded-2xl overflow-hidden border border-white/12 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <img
              src={about}
              className="w-full max-w-md object-cover"
              alt="About Virtual Classes"
            />
            <VideoPlayer />
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col items-start justify-center">
          <div className="flex text-sm font-semibold tracking-[0.18em] uppercase text-[#88a4ff] items-center gap-3">
            <span>About Us</span>
            <TfiLayoutLineSolid className="w-8 h-5" />
          </div>
          <h2 className="mt-2 md:text-[40px] text-[30px] font-bold text-white leading-tight">
            We Maximize Your{" "}
            <span className="text-[#88a4ff]">Learning Growth</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-300/80 leading-relaxed max-w-2xl">
            We provide a modern Learning Management System to simplify online
            education, track daily study goals, and enhance student-instructor
            collaboration efficiently.
          </p>

          <div className="mt-8 w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FEATURES.map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[#121b30]/80 border border-white/10 text-slate-100"
              >
                <BiSolidBadgeCheck className="w-5 h-5 text-[#88a4ff] shrink-0" />
                <span className="text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
