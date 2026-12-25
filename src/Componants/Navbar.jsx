import React from "react";
import { MdMenu } from "react-icons/md";

function Navbar({ setIsSidebarOpen }) {
  const todayFormatted = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 h-20 bg-linear-to-r from-[#0F52BA] to-[#1E64D6] shadow-md border-b border-blue-700/50">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: Menu Button + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden shrink-0 w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            aria-label="Open menu"
          >
            <MdMenu className="text-2xl" />
          </button>

          <div className="min-w-0">
            <h2 className="text-white font-semibold text-sm sm:text-lg lg:text-xl truncate">
              Welcome to Hospital Management System 👋
            </h2>
            <p className="text-blue-100 text-xs sm:text-sm hidden sm:block truncate">
              Manage doctors, patients and appointments efficiently
            </p>
          </div>
        </div>

        {/* Right: Date Badge */}
        <div className="shrink-0 flex items-center bg-white/15 border border-white/10 rounded-xl px-3 py-1.5 sm:px-4 sm:py-2">
          <div className="leading-tight text-center select-none">
            <p className="hidden sm:block text-[11px] uppercase tracking-wider text-blue-100 font-medium">
              Today
            </p>
            <h3 className="font-semibold text-white text-xs sm:text-sm whitespace-nowrap">
              {todayFormatted}
            </h3>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;