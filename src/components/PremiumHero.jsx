import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";
import fitobacImage from "../assets/optimized/1.png";
import fitobacLifestyle from "../assets/optimized/2.png";
import hepoLifestyle from "../assets/optimized/3.png";
import hepoImage from "../assets/optimized/4.png";
import anximoImage from "../assets/optimized/5.png";
import anximoLifestyle from "../assets/optimized/6.png";
import joditImage from "../assets/optimized/bone.png";
import joditLifestyle from "../assets/optimized/gf.png";
import vascularImage from "../assets/optimized/stressdip.png";
import exuberanceImage from "../assets/optimized/exb.png";
import heroVideo from "../assets/optimized/hero.mp4";

const slides = [
  {
    id: "jodit",
    type: "split",
    mainText: "EUCRASIA - Ayurveda Redesigned\nJoy of relief from the start",
    subText: "(As reported by 70 to 80% patients)",
    productName: "JODIT",
    productImage: joditImage,
    rightImage: joditLifestyle,
  },
  {
    id: "fitobac",
    type: "split",
    mainText: "From Agony to bliss\nCurated to cure/manage chronic afflictions",
    subText: "",
    productName: "FITOBAC",
    productImage: fitobacImage,
    rightImage: fitobacLifestyle,
  },
  {
    id: "hepo",
    type: "split",
    mainText: "From Distress/Stress to De-stress\nAyurvedic Products designed to provide maximum clinical outcomes",
    subText: "",
    productName: "HEPO-TS",
    productImage: hepoImage,
    rightImage: hepoLifestyle,
  },
  {
    id: "varicose",
    type: "split",
    mainText: "From Anxious to Exuberance\nDelivering an Assurance and Beyond",
    subText: "",
    productName: "VARICOSE",
    productImage: vascularImage,
    rightImage: exuberanceImage,
    rightImagePosition: "object-top",
  }
];

const PremiumHero = () => {
  const [[page, direction], setPage] = useState([0, 0]);

  // Infinite loop index
  const slideIndex = ((page % slides.length) + slides.length) % slides.length;
  const currentSlide = slides[slideIndex];

  const paginate = (newDirection) => {
    setPage([page + newDirection, newDirection]);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      paginate(1);
    }, 6000);
    return () => clearInterval(timer);
  }, [page]);

  return (
    <header className="relative w-full h-auto md:h-[100vh] md:min-h-[600px] overflow-hidden bg-black" aria-label="Premium Hero Carousel">
      {/* Mobile Video Background (Outside AnimatePresence for stability) */}
      <div className="relative w-full md:hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="w-full h-auto object-contain block"
          src={heroVideo}
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 w-full h-full hidden md:flex flex-row z-0"
        >
          {/* Left Section (Product Focus) */}
          <div className="w-1/2 h-full relative overflow-hidden bg-[#051664] border-r border-white/5">
            <motion.img
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              src={currentSlide.productImage}
              alt={currentSlide.productName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/5 pointer-events-none" />
          </div>

          {/* Right Section (Lifestyle Focus) */}
          <div className="w-1/2 h-full relative overflow-hidden bg-[#051664]">
            <motion.img
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.95 }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 }}
              src={currentSlide.rightImage}
              className={`w-full h-full object-cover ${currentSlide.rightImagePosition || 'object-center'}`}
              alt="Lifestyle"
            />
            <div className="absolute inset-0 bg-black/5 pointer-events-none" />
          </div>

          {/* Text Overlay */}
          <div className="absolute inset-0 flex items-end justify-center pointer-events-none z-10 px-4 md:px-8 pb-16 md:pb-24">
            <div className="text-center text-white bg-black/30 backdrop-blur-[10px] p-6 md:p-8 rounded-[2rem] border border-white/10 shadow-2xl w-[85%] lg:w-auto mx-auto lg:max-w-4xl">
              {currentSlide.mainText && currentSlide.mainText.split('\n').map((line, idx) => (
                <motion.h2
                  key={idx}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 + idx * 0.1, duration: 0.8 }}
                  className="text-lg md:text-2xl lg:text-3xl font-bold mb-2 md:mb-3 font-serif leading-tight whitespace-pre-wrap"
                >
                  {line}
                </motion.h2>
              ))}
              {currentSlide.subText && (
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                  className="text-xs md:text-base font-medium text-white/90"
                >
                  {currentSlide.subText}
                </motion.p>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Constraints */}
      <div className="absolute inset-0 z-20 pointer-events-none hidden md:flex items-center justify-between px-4 md:px-8">
        <button
          onClick={() => paginate(-1)}
          className="pointer-events-auto w-12 h-12 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/40 hover:scale-110 transition-all shadow-lg"
          aria-label="Previous Slide"
        >
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <button
          onClick={() => paginate(1)}
          className="pointer-events-auto w-12 h-12 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/40 hover:scale-110 transition-all shadow-lg"
          aria-label="Next Slide"
        >
          <ChevronRightIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Dots Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 hidden md:flex gap-3">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setPage([i, i > slideIndex ? 1 : -1])}
            className={`w-3 h-3 rounded-full transition-all ${i === slideIndex ? "bg-white scale-125" : "bg-white/40 hover:bg-white/60"}`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </header>
  );
};

export default PremiumHero;
