import React from "react";
import { IoClose } from "react-icons/io5";

function DoctorModal({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-red-100 hover:text-red-600 transition cursor-pointer"
          aria-label="Close modal"
        >
          <IoClose size={20} />
        </button>

        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export default DoctorModal;