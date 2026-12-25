import React, { useState, useEffect } from "react";
import DoctorData from "../Data/DoctorData";

function DoctorAddForm({ onClose, onDoctorAdded }) {
  const [doctor, setDoctor] = useState({
    name: "",
    department: "",
    specialist: "",
    time: "",
    phone: "",
    fee: "",
    image: "",
  });

  useEffect(() => {
    const savedDoctors = localStorage.getItem("doctors");
    if (!savedDoctors) {
      localStorage.setItem("doctors", JSON.stringify(DoctorData));
    }
  }, []);

  const handleChange = (e) => {
    setDoctor({ ...doctor, [e.target.name]: e.target.value });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setDoctor((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const doctors = JSON.parse(localStorage.getItem("doctors")) || [];

    const existingIds = doctors.map((d) => Number(d.id) || 0);
    const nextId = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;

    const newDoctor = {
      id: nextId,
      ...doctor,
      fee: Number(doctor.fee),
      image:
        doctor.image ||
        "https://via.placeholder.com/400x300?text=Doctor+Photo",
    };

    const updatedDoctors = [...doctors, newDoctor];
    localStorage.setItem("doctors", JSON.stringify(updatedDoctors));
    window.dispatchEvent(new Event("hospitalDataUpdated"));

    alert("Doctor added successfully!");

    if (onDoctorAdded) {
      onDoctorAdded();
    }

    if (onClose) {
      onClose();
    }

    setDoctor({
      name: "",
      department: "",
      specialist: "",
      time: "",
      phone: "",
      fee: "",
      image: "",
    });
  };

  const divStyle = "flex flex-col";
  const labelStyle = "text-xs font-semibold text-slate-600 mb-1";
  const inputStyle =
    "bg-white w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-[#0F52BA]";

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold text-slate-800 text-center mb-5">
        Add New Doctor
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className={divStyle}>
          <label className={labelStyle}>Dr. Name</label>
          <input
            type="text"
            name="name"
            value={doctor.name}
            onChange={handleChange}
            placeholder="Enter doctor name"
            className={inputStyle}
            required
          />
        </div>

        <div className={divStyle}>
          <label className={labelStyle}>Department</label>
          <select
            name="department"
            value={doctor.department}
            onChange={handleChange}
            className={inputStyle}
            required
          >
            <option value="">Select Department</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Neurology">Neurology</option>
            <option value="Orthopedics">Orthopedics</option>
            <option value="Dermatology">Dermatology</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Gynecology">Gynecology</option>
            <option value="ENT">ENT</option>
            <option value="Ophthalmology">Ophthalmology</option>
            <option value="Dental">Dental</option>
            <option value="General Medicine">General Medicine</option>
            <option value="Emergency">Emergency</option>
            <option value="Radiology">Radiology</option>
            <option value="Psychiatry">Psychiatry</option>
            <option value="Urology">Urology</option>
          </select>
        </div>

        <div className={divStyle}>
          <label className={labelStyle}>Specialist</label>
          <select
            name="specialist"
            value={doctor.specialist}
            onChange={handleChange}
            className={inputStyle}
            required
          >
            <option value="">Select Specialist</option>
            <option value="Heart Specialist">Heart Specialist</option>
            <option value="Brain Specialist">Brain Specialist</option>
            <option value="Bone Specialist">Bone Specialist</option>
            <option value="Skin Specialist">Skin Specialist</option>
            <option value="Child Specialist">Child Specialist</option>
            <option value="Gynecologist">Gynecologist</option>
            <option value="Ear, Nose & Throat">Ear, Nose & Throat</option>
            <option value="Eye Specialist">Eye Specialist</option>
            <option value="Dentist">Dentist</option>
            <option value="General Physician">General Physician</option>
          </select>
        </div>

        <div className={divStyle}>
          <label className={labelStyle}>Duty Time</label>
          <select
            name="time"
            value={doctor.time}
            onChange={handleChange}
            className={inputStyle}
            required
          >
            <option value="">Select Duty Shift</option>
            <option value="08:00 AM - 04:00 PM">08:00 AM - 04:00 PM</option>
            <option value="09:00 AM - 05:00 PM">09:00 AM - 05:00 PM</option>
            <option value="10:00 AM - 06:00 PM">10:00 AM - 06:00 PM</option>
            <option value="02:00 PM - 10:00 PM">02:00 PM - 10:00 PM</option>
            <option value="04:00 PM - 12:00 AM">04:00 PM - 12:00 AM</option>
            <option value="08:00 PM - 04:00 AM">08:00 PM - 04:00 AM</option>
            <option value="10:00 PM - 06:00 AM">10:00 PM - 06:00 AM</option>
            <option value="12:00 AM - 08:00 AM">12:00 AM - 08:00 AM</option>
          </select>
        </div>

        <div className={divStyle}>
          <label className={labelStyle}>Phone No.</label>
          <input
            type="tel"
            name="phone"
            value={doctor.phone}
            onChange={handleChange}
            placeholder="10-digit number"
            maxLength="10"
            className={inputStyle}
            required
          />
        </div>

        <div className={divStyle}>
          <label className={labelStyle}>Consultation Fee (₹)</label>
          <input
            type="number"
            name="fee"
            min="0"
            value={doctor.fee}
            onChange={handleChange}
            placeholder="e.g. 500"
            className={inputStyle}
            required
          />
        </div>

        <div className="md:col-span-2 flex flex-col">
          <label className={labelStyle}>Doctor Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImage}
            className={inputStyle}
          />
          {doctor.image && (
            <img
              src={doctor.image}
              alt="Preview"
              className="mt-3 w-24 h-24 rounded-xl object-cover border border-slate-200"
            />
          )}
        </div>

        <div className="md:col-span-2 mt-2">
          <button
            type="submit"
            className="w-full bg-[#0F52BA] hover:bg-[#0B3D91] text-white font-semibold py-3 rounded-xl transition shadow-sm cursor-pointer"
          >
            Save Doctor
          </button>
        </div>
      </form>
    </div>
  );
}

export default DoctorAddForm;