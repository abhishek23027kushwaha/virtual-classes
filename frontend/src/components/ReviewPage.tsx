import React, { useEffect, useState } from "react";
import ReviewCard from "./ReviewCard";
import { useAppSelector } from "../redux/hooks";
import type { Review } from "../types";

function ReviewPage() {
  const [latestReview, setLatestReview] = useState<Review[] | undefined>([]);
  const { allReview } = useAppSelector((state) => state.review);

  useEffect(() => {
    setLatestReview(allReview?.slice(0, 6));
  }, [allReview]);

  return (
    <section className="w-full py-16 px-5 sm:px-8 border-t border-white/8 flex items-center justify-center flex-col">
      <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#88a4ff] mb-2">
        Testimonials
      </span>
      <h2 className="md:text-[42px] text-[28px] font-bold text-center text-white">
        Real Reviews from{" "}
        <span className="text-[#88a4ff]">Real Learners</span>
      </h2>
      <p className="lg:w-[50%] md:w-[80%] text-sm sm:text-base text-center mt-4 mb-12 text-slate-300/80">
        Discover how Virtual Courses is transforming learning experiences
        through real feedback from students and professionals worldwide.
      </p>
      <div className="w-full max-w-7xl flex items-stretch justify-center flex-wrap gap-6">
        {latestReview?.map((item, index) => {
          const reviewer = typeof item.user === "string" ? undefined : item.user;
          return (
            <ReviewCard
              key={item._id || index}
              rating={item.rating}
              image={reviewer?.photoUrl}
              text={item.comment}
              name={reviewer?.name}
              role={reviewer?.role}
            />
          );
        })}
      </div>
    </section>
  );
}

export default ReviewPage;
