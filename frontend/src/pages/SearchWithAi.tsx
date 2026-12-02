import React, { useState } from "react";
import ai from "../assets/ai.png";
import ai1 from "../assets/SearchAi.png";
import { RiMicAiFill } from "react-icons/ri";
import axios from "axios";
import { serverUrl } from "../App";
import { useNavigate } from "react-router-dom";
import start from "../assets/start.mp3";
import { FaArrowLeftLong } from "react-icons/fa6";
import Nav from "../components/Nav";
import type { Course } from "../types";

function SearchWithAi() {
  const [input, setInput] = useState("");
  const [recommendations, setRecommendations] = useState<Course[]>([]);
  const [listening, setListening] = useState(false);
  const navigate = useNavigate();
  const startSound = new Audio(start);

  function speak(message: string) {
    const utterance = new SpeechSynthesisUtterance(message);
    window.speechSynthesis.speak(utterance);
  }

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  const handleSearch = async () => {
    if (!recognition) return;
    setListening(true);
    startSound.play();
    recognition.start();
    recognition.onresult = async (e) => {
      const transcript = e.results[0][0].transcript.trim();
      setInput(transcript);
      await handleRecommendation(transcript);
    };
  };

  const handleRecommendation = async (query: string) => {
    try {
      const result = await axios.post<Course[]>(
        `${serverUrl}/api/course/search`,
        { input: query },
        { withCredentials: true }
      );
      setRecommendations(result.data);
      if (result.data.length > 0) {
        speak("These are the top courses I found for you");
      } else {
        speak("No courses found");
      }
      setListening(false);
    } catch (error: unknown) {
      console.log(error);
      setListening(false);
    }
  };

  return (
    <div className="vc-page min-h-screen flex flex-col items-center px-4 pt-[92px] lg:pt-12 pb-16">
      <Nav />

      <div className="vc-card rounded-3xl p-6 sm:p-8 w-full max-w-2xl text-center relative">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 transition cursor-pointer absolute top-6 left-6"
          aria-label="Back to home"
        >
          <FaArrowLeftLong className="w-4 h-4" />
        </button>

        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-6 flex items-center justify-center gap-2.5">
          <img
            src={ai}
            className="w-8 h-8 rounded-full border border-white/15"
            alt="AI"
          />
          Search with <span className="text-[#88a4ff]">AI</span>
        </h1>

        <div className="flex items-center vc-input rounded-full overflow-hidden relative w-full pr-2">
          <input
            type="text"
            className="flex-grow px-5 py-3.5 bg-transparent text-white placeholder-slate-400 focus:outline-none text-sm sm:text-base"
            placeholder="What do you want to learn? (e.g. AI, MERN, Cloud...)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && input.trim()) {
                handleRecommendation(input);
              }
            }}
          />

          {input && (
            <button
              type="button"
              onClick={() => handleRecommendation(input)}
              className="mr-1.5 bg-[#88a4ff] hover:bg-[#9db6ff] rounded-full w-10 h-10 flex items-center justify-center shrink-0 cursor-pointer transition"
              title="Search"
            >
              <img src={ai} className="w-6 h-6 rounded-full" alt="Search" />
            </button>
          )}

          <button
            type="button"
            className="bg-white/10 hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center shrink-0 cursor-pointer transition"
            onClick={handleSearch}
            title="Voice search"
          >
            <RiMicAiFill className="w-5 h-5 text-[#88a4ff]" />
          </button>
        </div>
      </div>

      {recommendations.length > 0 ? (
        <div className="w-full max-w-6xl mt-12 px-2 sm:px-4">
          <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-white text-center flex items-center justify-center gap-3">
            <img
              src={ai1}
              className="w-10 h-10 rounded-full border border-white/15"
              alt="AI Results"
            />
            AI Search Results
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {recommendations.map((course, index) => (
              <div
                key={course._id || index}
                className="vc-card p-5 rounded-2xl hover:border-[#88a4ff]/45 transition-all duration-200 cursor-pointer"
                onClick={() => navigate(`/viewcourse/${course._id}`)}
              >
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] bg-[#88a4ff]/15 text-[#9eb5ff] border border-[#88a4ff]/25">
                  {course.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-2">
                  {course.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
      ) : listening ? (
        <p className="text-center text-lg mt-10 text-[#88a4ff] animate-pulse">
          Listening...
        </p>
      ) : (
        <p className="text-center text-base mt-10 text-slate-400">
          Ask anything or tap the mic to find matching courses.
        </p>
      )}
    </div>
  );
}

export default SearchWithAi;
