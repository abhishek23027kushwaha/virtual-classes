import React from "react";
import { SiViaplay, SiGoogledataproc, SiOpenaigym } from "react-icons/si";
import { TbDeviceDesktopAnalytics, TbBrandOpenai } from "react-icons/tb";
import { LiaUikit } from "react-icons/lia";
import { MdAppShortcut } from "react-icons/md";
import { FaHackerrank } from "react-icons/fa";
import { BsClipboardDataFill } from "react-icons/bs";
import { useNavigate } from "react-router-dom";

const CATEGORIES = [
  {
    name: "Web Development",
    Icon: TbDeviceDesktopAnalytics,
    accent: "text-[#88a4ff] bg-[#88a4ff]/15 border-[#88a4ff]/25",
  },
  {
    name: "UI UX Designing",
    Icon: LiaUikit,
    accent: "text-emerald-300 bg-emerald-500/15 border-emerald-400/25",
  },
  {
    name: "App Development",
    Icon: MdAppShortcut,
    accent: "text-amber-300 bg-amber-500/15 border-amber-400/25",
  },
  {
    name: "Ethical Hacking",
    Icon: FaHackerrank,
    accent: "text-rose-300 bg-rose-500/15 border-rose-400/25",
  },
  {
    name: "AI/ML",
    Icon: TbBrandOpenai,
    accent: "text-cyan-300 bg-cyan-500/15 border-cyan-400/25",
  },
  {
    name: "Data Science",
    Icon: SiGoogledataproc,
    accent: "text-violet-300 bg-violet-500/15 border-violet-400/25",
  },
  {
    name: "Data Analytics",
    Icon: BsClipboardDataFill,
    accent: "text-sky-300 bg-sky-500/15 border-sky-400/25",
  },
  {
    name: "AI Tools",
    Icon: SiOpenaigym,
    accent: "text-amber-200 bg-amber-400/15 border-amber-300/25",
  },
];

function ExploreCourses() {
  const navigate = useNavigate();

  return (
    <section className="w-full py-16 px-5 sm:px-8 lg:px-14">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12">
        <div className="w-full lg:w-[360px] flex flex-col items-start justify-center">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#88a4ff] mb-2">
            Categories
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
            Explore Our <span className="text-[#88a4ff]">Courses</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-300/80 leading-relaxed">
            Discover structured, mentor-led programs across software engineering,
            AI, cloud, data science, and product design.
          </p>
          <button
            type="button"
            className="mt-7 px-6 py-3 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold text-sm sm:text-base flex items-center gap-2.5 transition cursor-pointer shadow-lg shadow-[#88a4ff]/15"
            onClick={() => navigate("/allcourses")}
          >
            <span>Explore Courses</span>
            <SiViaplay className="w-5 h-5 fill-slate-950" />
          </button>
        </div>

        <div className="w-full lg:flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
          {CATEGORIES.map(({ name, Icon, accent }) => (
            <button
              key={name}
              type="button"
              onClick={() => navigate("/allcourses")}
              className="group p-4 rounded-2xl bg-[#121b30]/80 border border-white/10 hover:border-[#88a4ff]/45 hover:-translate-y-0.5 transition-all flex flex-col items-center justify-center gap-3 text-center cursor-pointer shadow-md"
            >
              <div
                className={`w-14 h-14 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${accent}`}
              >
                <Icon className="w-7 h-7" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-slate-200 group-hover:text-white">
                {name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ExploreCourses;
