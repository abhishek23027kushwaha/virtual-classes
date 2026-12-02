import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  CornerDownLeft,
  Pencil,
} from "lucide-react";
import heroDesk from "../assets/hero-desk.jpg";
import logo from "../assets/logo.jpg";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { openLoginModal } from "../redux/userSlice";
import {
  getContinueLearningItem,
  getDailyGoalSnapshot,
  updateDailyGoalHours,
  type DailyGoalSnapshot,
} from "../utils/learningProgress";

interface QuoteItem {
  text: string;
  author: string;
}

const STUDY_QUOTES: QuoteItem[] = [
  {
    text: "Reading maketh a full man; conference a ready man; and writing an exact man.",
    author: "Francis Bacon",
  },
  {
    text: "Tell me and I forget, teach me and I may remember, involve me and I learn.",
    author: "Benjamin Franklin",
  },
  {
    text: "Live as if you were to die tomorrow. Learn as if you were to live forever.",
    author: "Mahatma Gandhi",
  },
  {
    text: "The expert in anything was once a beginner who stayed consistent one lesson at a time.",
    author: "Helen Hayes",
  },
  {
    text: "Small daily improvements over time lead to stunning long-term mastery.",
    author: "Robin Sharma",
  },
];

const GOAL_HOUR_OPTIONS = [2, 4, 6, 8];

function formatDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

function getTimeGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDateTimeTicker(date: Date): string {
  const weekday = date
    .toLocaleDateString("en-US", { weekday: "long" })
    .toUpperCase();
  const day = date.toLocaleDateString("en-US", { day: "2-digit" });
  const month = date
    .toLocaleDateString("en-US", { month: "long" })
    .toUpperCase();
  const time = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return `${weekday}, ${day} ${month} · ${time}`;
}

function getDailyQuote(date: Date): QuoteItem {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)
  );
  // Anchor offset so initial day displays the classic Francis Bacon quote
  const index = (dayOfYear - 332 + STUDY_QUOTES.length * 100) % STUDY_QUOTES.length;
  return STUDY_QUOTES[index];
}

interface GoalCardContentProps {
  snapshot: DailyGoalSnapshot;
  onSelectGoalHours: (hours: number) => void;
  compact?: boolean;
}

const GoalCardContent: React.FC<GoalCardContentProps> = ({
  snapshot,
  onSelectGoalHours,
  compact = false,
}) => {
  const [editingGoal, setEditingGoal] = useState(false);
  const goalHours = Math.max(1, Math.round(snapshot.goalMinutes / 60));
  const fillWidth =
    snapshot.percentComplete > 0 ? Math.max(5, snapshot.percentComplete) : 4;

  return (
    <div className="flex flex-col justify-between h-full w-full select-none pointer-events-auto">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p
            className={`font-medium tracking-wide text-[#f2d6b6]/90 ${
              compact ? "text-[10px] xl:text-[12px]" : "text-xs"
            }`}
          >
            Today&apos;s goal
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              className={`font-extrabold tracking-tight text-[#fff2de] tabular-nums leading-none drop-shadow-[0_2px_8px_rgba(255,176,66,0.28)] ${
                compact ? "text-lg xl:text-[26px]" : "text-3xl"
              }`}
            >
              {formatDuration(snapshot.studiedMinutes)}
            </span>
            <span
              className={`text-[#d6c2ad] font-semibold ${
                compact ? "text-[11px] xl:text-[14px]" : "text-sm"
              }`}
            >
              / {goalHours} hr
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditingGoal((prev) => !prev)}
          aria-label="Edit daily goal"
          title="Edit daily goal"
          className={`rounded-full bg-white/14 hover:bg-white/25 border border-white/20 flex items-center justify-center text-[#fff2de] transition cursor-pointer shrink-0 shadow-sm ${
            compact ? "w-5 h-5 xl:w-6 xl:h-6" : "w-7 h-7"
          }`}
        >
          <Pencil
            className={compact ? "w-2.5 h-2.5 xl:w-3 xl:h-3" : "w-3.5 h-3.5"}
          />
        </button>
      </div>

      {editingGoal ? (
        <div className="flex items-center justify-between gap-1.5 my-1">
          {GOAL_HOUR_OPTIONS.map((hrs) => (
            <button
              key={hrs}
              type="button"
              onClick={() => {
                onSelectGoalHours(hrs);
                setEditingGoal(false);
              }}
              className={`flex-1 py-1 rounded-md font-semibold transition cursor-pointer ${
                compact ? "text-[9px] xl:text-[11px]" : "text-xs"
              } ${
                goalHours === hrs
                  ? "bg-amber-400 text-slate-950"
                  : "bg-white/12 text-[#f5e7d6] hover:bg-white/22"
              }`}
            >
              {hrs} hr
            </button>
          ))}
        </div>
      ) : (
        <div className={compact ? "my-1.5" : "my-3"}>
          <div
            className={`w-full rounded-full bg-white/14 overflow-hidden ring-1 ring-white/10 ${
              compact ? "h-2 xl:h-2.5" : "h-3"
            }`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ff9f1c] via-[#ffbf3c] to-[#34d399] shadow-[0_0_12px_rgba(255,175,38,0.75)] transition-all duration-500"
              style={{ width: `${fillWidth}%` }}
            />
          </div>
        </div>
      )}

      <div
        className={`flex items-center justify-between gap-1.5 font-medium text-[#efe4d6]/95 tabular-nums ${
          compact ? "text-[8.5px] xl:text-[10.5px]" : "text-xs"
        }`}
      >
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <BookOpen className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-[#60a5fa] shrink-0 stroke-[2.3]" />
          {snapshot.lessonsToday}{" "}
          {snapshot.lessonsToday === 1 ? "lesson" : "lessons"}
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <Clock className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-[#fbbf24] shrink-0 stroke-[2.3]" />
          {formatDuration(snapshot.remainingMinutes)} left
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <CheckCircle2 className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-[#22c55e] shrink-0 stroke-[2.3]" />
          {snapshot.percentComplete}% complete
        </span>
      </div>
    </div>
  );
};

const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { userData } = useAppSelector((state) => state.user);
  const { courseData } = useAppSelector((state) => state.course);

  const [now, setNow] = useState<Date>(() => new Date());
  const [goalSnapshot, setGoalSnapshot] = useState<DailyGoalSnapshot>(() =>
    getDailyGoalSnapshot(userData?._id)
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setGoalSnapshot(getDailyGoalSnapshot(userData?._id));
  }, [userData?._id]);

  const firstName = useMemo(() => {
    const raw = userData?.name?.trim();
    if (!raw) return "learner";
    return raw.split(/\s+/)[0].toLowerCase();
  }, [userData?.name]);

  const quote = useMemo(() => getDailyQuote(now), [now]);

  const continueItem = useMemo(
    () =>
      getContinueLearningItem(
        userData?.enrolledCourses,
        courseData ?? [],
        userData?._id
      ),
    [userData?.enrolledCourses, userData?._id, courseData]
  );

  const handleGoalHoursChange = (hours: number) => {
    setGoalSnapshot(updateDailyGoalHours(userData?._id, hours));
  };

  const handleContinueClick = () => {
    if (!userData) {
      dispatch(openLoginModal());
      return;
    }
    if (!continueItem) {
      navigate("/allcourses");
      return;
    }
    if (continueItem.isEnrolled) {
      navigate(`/viewlecture/${continueItem.course._id}`);
      return;
    }
    navigate(`/viewcourse/${continueItem.course._id}`);
  };

  return (
    <section
      className="relative w-full min-h-[480px] lg:min-h-0 lg:h-[430px] xl:h-[470px] overflow-hidden text-white"
      style={{
        background:
          "linear-gradient(125deg, #162850 0%, #0f1b38 38%, #0a1226 100%)",
      }}
    >
      {/* Mobile / tablet backdrop */}
      <div className="pointer-events-none absolute inset-0 lg:hidden">
        <img
          src={heroDesk}
          alt="Night study desk setup"
          className="w-full h-full object-cover object-[76%_center] opacity-45"
        />
      </div>

      {/* Desktop right-aligned 16:9 desk stage: keeps mug/plant clear of Continue card and laptop + lamp fully framed */}
      <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 overflow-visible aspect-video h-full">
        <div
          className="relative w-full h-full"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.65) 16%, black 34%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.65) 16%, black 34%)",
          }}
        >
          <img
            src={heroDesk}
            alt="Night study desk setup"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Interactive "Today's goal" inside the laptop screen glass panel */}
        <div
          className="absolute flex items-center px-3.5 xl:px-4 py-2 xl:py-3 rounded-lg"
          style={{
            left: "64.2%",
            top: "52.0%",
            width: "28.1%",
            height: "21.2%",
            background:
              "linear-gradient(155deg, rgba(64, 38, 22, 0.56) 0%, rgba(28, 24, 28, 0.72) 55%, rgba(16, 18, 26, 0.84) 100%)",
            boxShadow: "inset 0 1px 0 rgba(255, 200, 140, 0.16)",
            transform: "perspective(900px) rotateY(-11deg) rotateZ(2.2deg)",
            transformOrigin: "center center",
          }}
        >
          <GoalCardContent
            snapshot={goalSnapshot}
            onSelectGoalHours={handleGoalHoursChange}
            compact
          />
        </div>
      </div>

      {/* Subtle cobalt-navy left scrim + bottom vignette for seamless blending */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(16, 30, 62, 0.96) 0%, rgba(13, 24, 50, 0.86) 36%, rgba(11, 20, 42, 0.32) 58%, rgba(10, 16, 30, 0) 76%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
        style={{
          background:
            "linear-gradient(180deg, rgba(10, 18, 38, 0) 0%, rgba(10, 18, 38, 0.55) 100%)",
        }}
      />

      {/* Foreground Content */}
      <div className="relative z-[2] max-w-[1380px] mx-auto h-full px-5 sm:px-8 lg:px-10 xl:px-12 pt-[86px] pb-8 lg:py-8 flex flex-col justify-center">
        <div className="max-w-[500px]">
          {/* Live Date & Clock Ticker */}
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-slate-300/75 tabular-nums">
            {formatDateTimeTicker(now)}
          </p>

          {/* Personalized Greeting */}
          <h1 className="mt-2 text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight leading-[1.12] text-white">
            {getTimeGreeting(now)},{" "}
            <span className="text-[#88a4ff]">{firstName}.</span>
          </h1>

          {/* Study Quote */}
          <div className="mt-3.5 max-w-[460px]">
            <blockquote className="font-serif italic text-[15px] sm:text-[17px] leading-relaxed text-slate-200/90">
              &ldquo;{quote.text}&rdquo;
            </blockquote>
            <p className="mt-1.5 text-right text-xs text-slate-400">
              &mdash; {quote.author}
            </p>
          </div>

          {/* Glassmorphic Continue Learning Pill */}
          <div className="mt-5 max-w-[465px] rounded-2xl bg-[#141c2e]/80 backdrop-blur-md border border-white/10 p-2.5 flex items-center gap-3 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
            <div className="w-[78px] sm:w-[88px] aspect-video rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-white/10">
              <img
                src={continueItem?.course.thumbnail || logo}
                alt={continueItem?.course.title || "Virtual Classes"}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              {continueItem ? (
                <>
                  <p className="text-[11px] text-slate-300/80 truncate">
                    {continueItem.isEnrolled ? "Continue" : "Featured"} &middot;{" "}
                    Lesson {continueItem.lessonNumber} of{" "}
                    {continueItem.totalLessons}
                  </p>
                  <p className="mt-0.5 text-[13px] sm:text-sm font-semibold text-white truncate">
                    {continueItem.course.title}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1 flex-1 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#88a4ff] transition-all duration-300"
                        style={{
                          width: `${Math.max(4, continueItem.percent)}%`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] tabular-nums text-slate-300/80 shrink-0">
                      {continueItem.percent}%
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[11px] text-slate-300/80">
                    Start learning &middot; Virtual Classes
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white truncate">
                    Explore our curated courses
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleContinueClick}
              title={userData ? "Continue learning" : "Sign in to continue"}
              className="px-3.5 py-2.5 rounded-xl bg-[#88a4ff] hover:bg-[#9db6ff] active:scale-[0.98] text-slate-950 font-semibold text-[13px] inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer shadow-sm"
            >
              <span>Enter</span>
              <CornerDownLeft className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>
          </div>

          {/* Mobile / Tablet fallback Today's Goal Card */}
          <div className="mt-4 lg:hidden max-w-[465px] rounded-2xl bg-[#141c2e]/80 backdrop-blur-md border border-white/10 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
            <GoalCardContent
              snapshot={goalSnapshot}
              onSelectGoalHours={handleGoalHoursChange}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
