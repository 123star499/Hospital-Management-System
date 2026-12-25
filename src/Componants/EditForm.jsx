import React, { useEffect, useState } from "react";

const EditForm = ({ Doctor, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    specialist: "",
    time: "",
    phone: "",
    fee: "",
    image: "",
  });

  useEffect(() => {
    if (Doctor) {
      setFormData({
        name: Doctor.name || "",
        department: Doctor.department || "",
        specialist: Doctor.specialist || "",
        time: Doctor.time || "",
        phone: Doctor.phone || "",
        fee: Doctor.fee || "",
        image: Doctor.image || "",
      });
    }
  }, [Doctor]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!Doctor) return;

    const doctors = JSON.parse(localStorage.getItem("doctors")) || [];
    const updatedDoctors = doctors.map((d) =>
      d.id === Doctor.id
        ? { ...d, ...formData, fee: Number(formData.fee) }
        : d
    );

    localStorage.setItem("doctors", JSON.stringify(updatedDoctors));
    window.dispatchEvent(new Event("hospitalDataUpdated"));

    if (onClose) onClose();
  };

  const labelStyle = "block text-xs font-semibold text-slate-600 mb-1";
  const inputStyle =
    "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-[#0F52BA]";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
          <h2 className="text-xl font-bold text-slate-800">Edit Doctor</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleUpdate} className="space-y-3.5">
          <div>
            <label className={labelStyle}>Doctor Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={inputStyle}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelStyle}>Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label className={labelStyle}>Specialist</label>
              <input
                type="text"
                name="specialist"
                value={formData.specialist}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelStyle}>Duty Time</label>
            <input
              type="text"
              name="time"
              value={formData.time}
              onChange={handleChange}
              placeholder="e.g. 09:00 AM - 05:00 PM"
              className={inputStyle}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelStyle}>Phone No.</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label className={labelStyle}>Fee (₹)</label>
              <input
                type="number"
                name="fee"
                min="0"
                value={formData.fee}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelStyle}>Image URL</label>
            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              className={inputStyle}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0F52BA] text-white font-semibold hover:bg-[#0B3D91] transition shadow-sm cursor-pointer"
            >
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditForm;