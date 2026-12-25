import { FaHospital } from "react-icons/fa";
import { MdDashboard, MdClose } from "react-icons/md";
import { FaUserDoctor } from "react-icons/fa6";
import { CiUser, CiSettings } from "react-icons/ci";
import { IoMdLogOut } from "react-icons/io";
import React from "react";

function SideBar({ page, setPage, isOpen, setIsOpen }) {
  const handleNavigate = (targetPage) => {
    setPage(targetPage);
    setIsOpen(false);
  };

  const getNavButtonStyle = (targetPage) => {
    const isActive = page === targetPage;
    return `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-[15px] cursor-pointer ${
      isActive
        ? "bg-[#082C6C] text-white font-semibold shadow-sm"
        : "text-white/85 hover:bg-[#0A2F73] hover:text-white font-medium"
    }`;
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");

    if (confirmLogout) {
      localStorage.removeItem("user");
      sessionStorage.clear();
      window.location.href = "/";
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 lg:w-72 shrink-0 bg-[#0B3D91] text-white flex flex-col z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-6 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-white/10 flex items-center justify-center">
              <FaHospital className="text-xl text-white" />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <h1 className="text-lg font-bold tracking-wide text-white truncate">
                Hospital
              </h1>
              <p className="text-xs text-white/75 truncate">
                Management System
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden text-2xl text-white/80 hover:text-white"
            aria-label="Close menu"
          >
            <MdClose />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-5 space-y-2 overflow-y-auto">
          <button
            onClick={() => handleNavigate("dashboard")}
            className={getNavButtonStyle("dashboard")}
          >
            <MdDashboard className="text-xl shrink-0" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => handleNavigate("doctorList")}
            className={getNavButtonStyle("doctorList")}
          >
            <FaUserDoctor className="text-xl shrink-0" />
            <span>Doctor List</span>
          </button>

          <button
            onClick={() => handleNavigate("patientList")}
            className={getNavButtonStyle("patientList")}
          >
            <CiUser className="text-xl shrink-0" />
            <span>Patient List</span>
          </button>

          <button
            onClick={() => handleNavigate("settings")}
            className={getNavButtonStyle("settings")}
          >
            <CiSettings className="text-xl shrink-0" />
            <span>Settings</span>
          </button>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/90 hover:bg-red-600 hover:text-white transition font-medium cursor-pointer"
          >
            <IoMdLogOut className="text-xl shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default SideBar;