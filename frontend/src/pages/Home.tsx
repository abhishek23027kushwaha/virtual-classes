import React from "react";
import Nav from "../components/Nav";
import HeroSection from "../components/HeroSection";
import Logos from "../components/Logos";
import About from "../components/About";
import Footer from "../components/Footer";
import ExploreCourses from "@/components/ExploreCourses";
import Cardspage from "@/components/CardPages";
import useGetAllReview from "@/customhooks/getAllReview";
import ReviewPage from "@/components/ReviewPage";

function Home() {
  useGetAllReview();

  return (
    <div className="w-full min-h-screen overflow-hidden vc-page">
      <Nav />
      <HeroSection />
      <Logos />
      <ExploreCourses />
      <Cardspage />
      <About />
      <ReviewPage />
      <Footer />
    </div>
  );
}

export default Home;
