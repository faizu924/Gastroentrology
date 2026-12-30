import React, { useEffect, useState } from 'react';
import { DOCTOR_PROFILE } from '../data/gastroData';
let hasShownWelcomeThisVisit = false;
export const WelcomePopup = () => {
    const [visible, setVisible] = useState(() => {
        if (hasShownWelcomeThisVisit)
            return false;
        hasShownWelcomeThisVisit = true;
        return true;
    });
    const [closing, setClosing] = useState(false);
    useEffect(() => {
        if (!visible)
            return;
        const fadeTimer = setTimeout(() => setClosing(true), 4700);
        const hideTimer = setTimeout(() => setVisible(false), 5000);
        return () => {
            clearTimeout(fadeTimer);
            clearTimeout(hideTimer);
        };
    }, [visible]);
    if (!visible)
        return null;
    return (<div onClick={() => setVisible(false)} role="status" aria-live="polite" className={`fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,680px)] rounded-full bg-gradient-to-b from-white via-[#f2faff] to-[#dff3fe] border border-sky-200/90 shadow-[0_12px_32px_-6px_rgba(6,182,212,0.28)] px-8 py-3.5 text-center cursor-pointer overflow-hidden transition-all duration-300 ${closing ? 'opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'}`}>
      <p className="text-sm sm:text-[15px] font-bold text-[#0284c7] leading-snug">
        Welcome back, {DOCTOR_PROFILE.name} !
      </p>
      <p className="text-xs sm:text-[13px] font-medium text-[#0ea5e9] mt-0.5">
        Your dashboard is updated with today&apos;s schedule and patient analytics
      </p>
      {/* 5-second bottom cyan progress accent */}
      <div className="absolute bottom-0 left-6 right-6 h-[3px] bg-sky-100/80 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-cyan-400 to-sky-500 animate-shrink-5s rounded-full"/>
      </div>
    </div>);
};
