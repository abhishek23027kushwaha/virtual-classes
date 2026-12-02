import React from "react";
import { FaStar } from "react-icons/fa6";
import { FaRegStar } from "react-icons/fa";
import emptyImg from "../assets/empty.jpg";

interface ReviewCardProps {
  text?: string;
  name?: string;
  image?: string;
  rating: number;
  role?: string;
}

const ReviewCard: React.FC<ReviewCardProps> = ({
  text,
  name,
  image,
  rating,
  role,
}) => {
  return (
    <div className="vc-card p-6 rounded-2xl hover:border-[#88a4ff]/40 transition-all duration-300 max-w-sm w-full flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-1 mb-3 text-amber-400 text-sm">
          {Array(5)
            .fill(0)
            .map((_, i) => (
              <span key={i}>{i < rating ? <FaStar /> : <FaRegStar />}</span>
            ))}
        </div>

        <p className="text-slate-200/90 text-sm leading-relaxed mb-6">
          {text}
        </p>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-white/10">
        <img
          src={image || emptyImg}
          alt={name || "Learner"}
          className="w-10 h-10 rounded-full object-cover border border-white/20"
        />
        <div>
          <h4 className="font-semibold text-white text-sm">{name}</h4>
          <p className="text-xs text-slate-400 capitalize">{role}</p>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;
