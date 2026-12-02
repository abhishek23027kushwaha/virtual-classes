import React from "react";
import { FaStar } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import emptyImg from "../assets/empty.jpg";
import type { Review } from "../types";

interface CourseCardProps {
  thumbnail?: string;
  title: string;
  category: string;
  price?: number;
  id: string;
  reviews?: (string | Review)[];
}

const CourseCard: React.FC<CourseCardProps> = ({
  thumbnail,
  title,
  category,
  price,
  id,
  reviews,
}) => {
  const navigate = useNavigate();

  const calculateAverageRating = (
    reviewList?: (string | Review)[]
  ): number | string => {
    if (!reviewList || reviewList.length === 0) return "0.0";
    const total = reviewList.reduce(
      (sum, review) => sum + (typeof review === "string" ? 0 : review.rating),
      0
    );
    return (total / reviewList.length).toFixed(1);
  };

  const avgRating = calculateAverageRating(reviews);

  return (
    <div
      className="max-w-sm w-full vc-card rounded-2xl overflow-hidden hover:border-[#88a4ff]/45 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
      onClick={() => navigate(`/viewcourse/${id}`)}
    >
      <div className="relative aspect-video w-full bg-[#0d1528] overflow-hidden">
        <img
          src={thumbnail || emptyImg}
          alt={title}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#88a4ff]/15 text-[#9eb5ff] border border-[#88a4ff]/25 capitalize">
            {category}
          </span>
          <h2 className="mt-2.5 text-lg font-semibold text-white line-clamp-2">
            {title}
          </h2>
        </div>

        <div className="flex items-center justify-between text-sm pt-3 border-t border-white/10">
          <span className="font-bold text-white text-base">
            {price !== undefined ? `₹${price}` : "Free"}
          </span>

          <span className="flex items-center gap-1.5 text-slate-200 font-medium">
            <FaStar className="text-amber-400" /> {avgRating}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
