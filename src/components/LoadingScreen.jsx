import React, { useState, useEffect } from 'react';

import favicon from '../assets/optimized/favicon.ico';

const LoadingScreen = ({ onComplete }) => {
  const fullText = "EUCRASIA";
  const [displayedText, setDisplayedText] = useState("");
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [showIcon, setShowIcon] = useState(false);

  useEffect(() => {
    // Prevent scrolling while loading
    document.body.style.overflow = 'hidden';

    // Show icon first
    const iconTimeout = setTimeout(() => {
      setShowIcon(true);
    }, 100);

    let currentIndex = 0;
    const typingInterval = setInterval(() => {
      if (currentIndex < fullText.length) {
        setDisplayedText(fullText.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        clearInterval(typingInterval);
      }
    }, 50); // Accelerated characters

    const fadeOutTimeout = setTimeout(() => {
      setIsFadingOut(true);
    }, 1000);

    // Call onComplete to unmount at exactly 3 seconds
    const finishTimeout = setTimeout(() => {
      onComplete();
    }, 1500);

    return () => {
      clearTimeout(iconTimeout);
      clearInterval(typingInterval);
      clearTimeout(fadeOutTimeout);
      clearTimeout(finishTimeout);
      document.body.style.overflow = 'unset';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div 
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#F9FAFB] transition-opacity duration-500 ${
        isFadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex items-center gap-4 md:gap-6">
        {/* Favicon Icon */}
        <div className={`transition-all duration-700 transform ${showIcon ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
          <img 
            src={favicon} 
            alt="Eucrasia Logo" 
            className="w-10 h-10 md:w-16 md:h-16 object-contain filter drop-shadow-sm"
          />
        </div>

        <div className="text-4xl md:text-6xl font-bold tracking-[0.2em] flex items-center">
          <span className="text-emerald-700">{displayedText}</span>
          {/* Blinking cursor effect */}
          <span className="block w-1.5 md:w-2 h-10 md:h-14 ml-2 md:ml-3 bg-emerald-600 animate-pulse"></span>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
