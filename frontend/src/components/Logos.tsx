import React from "react";
import { MdCastForEducation } from "react-icons/md";
import { SiOpenaccess } from "react-icons/si";
import { FaSackDollar } from "react-icons/fa6";
import { BiSupport } from "react-icons/bi";
import { FaUsers } from "react-icons/fa";

const HIGHLIGHTS = [
  { Icon: MdCastForEducation, label: "20k+ Online Courses" },
  { Icon: SiOpenaccess, label: "Lifetime Access" },
  { Icon: FaSackDollar, label: "Value For Money" },
  { Icon: BiSupport, label: "Lifetime Support" },
  { Icon: FaUsers, label: "Community Support" },
];

function Logos() {
  return (
    <section className="w-full py-10 px-4 sm:px-8 border-b border-white/8 bg-[#0b1329]/60">
      <div className="max-w-7xl mx-auto flex items-center justify-center flex-wrap gap-3 sm:gap-4">
        {HIGHLIGHTS.map(({ Icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#121b30]/85 border border-white/10 hover:border-[#88a4ff]/40 transition text-slate-100 shadow-sm"
          >
            <Icon className="w-6 h-6 text-[#88a4ff] shrink-0" />
            <span className="text-sm font-medium text-slate-200">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Logos;
