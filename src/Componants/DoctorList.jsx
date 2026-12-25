import React, { useEffect, useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import DoctorData from "../Data/DoctorData";
import EditForm from "./EditForm";
import Search from "./Search";
import DoctorAddForm from "./DoctorAddForm";
import DoctorModal from "./DoctorModal";
import PatientModal from "./PatientModal";
import PatientForm from "./PatientForm";

function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const handleEditClick = (doctor) => {
    setSelectedDoctor(doctor);
    setIsModelOpen(true);
  };

  const handleBookNow = (doctor) => {
    setBookingDoctor(doctor);
  };

  const handleDeleteDoctor = (doctor) => {
    const confirmDelete = window.confirm(
      `Do you want to delete Dr. ${doctor.name}?`
    );
    if (!confirmDelete) return;

    const updatedDoctors = doctors.filter((d) => d.id !== doctor.id);
    setDoctors(updatedDoctors);
    localStorage.setItem("doctors", JSON.stringify(updatedDoctors));
    window.dispatchEvent(new Event("hospitalDataUpdated"));
  };

  const handleSaveAppointment = (newPatient) => {
    const existingPatients = JSON.parse(localStorage.getItem("patients")) || [];
    const updatedPatients = [...existingPatients, newPatient];
    localStorage.setItem("patients", JSON.stringify(updatedPatients));
    window.dispatchEvent(new Event("hospitalDataUpdated"));
    setBookingDoctor(null);
  };

  const loadDoctors = () => {
    const savedDoctors = JSON.parse(localStorage.getItem("doctors"));

    if (savedDoctors && savedDoctors.length > 0) {
      setDoctors(savedDoctors);
    } else {
      setDoctors(DoctorData);
      localStorage.setItem("doctors", JSON.stringify(DoctorData));
    }
  };

  useEffect(() => {
    loadDoctors();
    window.addEventListener("storage", loadDoctors);
    window.addEventListener("hospitalDataUpdated", loadDoctors);

    return () => {
      window.removeEventListener("storage", loadDoctors);
      window.removeEventListener("hospitalDataUpdated", loadDoctors);
    };
  }, []);

  const specializations = [
    "All",
    ...new Set(doctors.map((doctor) => doctor.specialist).filter(Boolean)),
  ];

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSpecialization =
      selectedSpecialization === "All" ||
      doctor.specialist === selectedSpecialization;

    const matchesSearch =
      (doctor.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doctor.specialist || "").toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSpecialization && matchesSearch;
  });

  const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage);

  const currentDoctors = filteredDoctors.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedSpecialization]);

  const isDoctorActive = (timeRange) => {
    if (!timeRange || !timeRange.includes(" - ")) return false;

    const [start, end] = timeRange.split(" - ");

    const parseTime = (timeStr) => {
      const [time, modifier] = timeStr.trim().split(" ");
      let [hours, minutes] = time.split(":").map(Number);

      if (modifier === "PM" && hours !== 12) hours += 12;
      if (modifier === "AM" && hours === 12) hours = 0;

      return hours * 60 + (minutes || 0);
    };

    const current = new Date();
    const currentMinutes = current.getHours() * 60 + current.getMinutes();

    const startMinutes = parseTime(start);
    const endMinutes = parseTime(end);

    if (startMinutes < endMinutes) {
      return currentMinutes >= startMinutes && currentMinutes < endMinutes;
    }

    return currentMinutes >= startMinutes || currentMinutes < endMinutes;
  };

  return (
    <>
      <div className="min-h-screen bg-[#F3F5F9] p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
              Doctor List
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Total {filteredDoctors.length} doctor
              {filteredDoctors.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="rounded-xl bg-[#0F52BA] px-5 py-2.5 text-white font-semibold hover:bg-[#0B3D91] transition shadow-sm cursor-pointer"
          >
            + Add Doctor
          </button>
        </div>

        {/* Search & Filter */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 mb-6">
          <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
            <div className="w-full md:max-w-sm">
              <Search
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                placeholder="Search doctor..."
              />
            </div>

            <div className="w-full md:w-64">
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-[#0F52BA]"
              >
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Doctor Cards Grid */}
        {currentDoctors.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center text-slate-500">
            No doctors found.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {currentDoctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col h-full"
                >
                  <div className="relative h-52 overflow-hidden shrink-0">
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Edit & Delete Buttons */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditClick(doctor)}
                        className="w-9 h-9 rounded-full bg-white shadow flex items-center justify-center text-[#0B3D91] hover:bg-[#0B3D91] hover:text-white transition cursor-pointer"
                        aria-label="Edit doctor"
                      >
                        <FiEdit2 size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDoctor(doctor)}
                        className="w-9 h-9 rounded-full bg-white shadow flex items-center justify-center text-red-600 hover:bg-red-600 hover:text-white transition cursor-pointer"
                        aria-label="Delete doctor"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>

                    <span className="absolute top-3 right-3 bg-[#0F52BA] text-white text-xs font-semibold px-3 py-1 rounded-full">
                      {doctor.department}
                    </span>

                    <span
                      className={`absolute bottom-3 right-3 text-white text-xs font-semibold px-3 py-1 rounded-full ${
                        isDoctorActive(doctor.time)
                          ? "bg-emerald-500"
                          : "bg-rose-500"
                      }`}
                    >
                      {isDoctorActive(doctor.time) ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        Dr. {doctor.name}
                      </h3>
                      <p className="text-[#0F52BA] text-sm font-medium mt-0.5">
                        {doctor.specialist}
                      </p>

                      <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <span>📞</span>
                          <span>{doctor.phone}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span>🕒</span>
                          <span>{doctor.time}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-xl font-bold text-[#0B3D91]">
                        ₹{doctor.fee}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBookNow(doctor)}
                        className="bg-[#0F52BA] hover:bg-[#0B3D91] text-white text-sm px-4 py-2 rounded-xl font-semibold transition cursor-pointer"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 hover:bg-[#0F52BA] hover:text-white transition cursor-pointer"
                >
                  Prev
                </button>

                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => setCurrentPage(index + 1)}
                    className={`px-4 py-2 rounded-xl font-semibold transition cursor-pointer ${
                      currentPage === index + 1
                        ? "bg-[#0F52BA] text-white"
                        : "bg-white border border-slate-200 text-slate-700 hover:bg-blue-50"
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 hover:bg-[#0F52BA] hover:text-white transition cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {isModelOpen && (
        <EditForm
          Doctor={selectedDoctor}
          onClose={() => {
            setIsModelOpen(false);
            loadDoctors();
            window.dispatchEvent(new Event("hospitalDataUpdated"));
          }}
        />
      )}

      {showAddForm && (
        <DoctorModal onClose={() => setShowAddForm(false)}>
          <DoctorAddForm
            onClose={() => setShowAddForm(false)}
            onDoctorAdded={() => {
              loadDoctors();
              window.dispatchEvent(new Event("hospitalDataUpdated"));
            }}
          />
        </DoctorModal>
      )}

      {bookingDoctor && (
        <PatientModal
          title={`Book Appointment — Dr. ${bookingDoctor.name}`}
          onClose={() => setBookingDoctor(null)}
        >
          <PatientForm
            onSave={handleSaveAppointment}
            preselectedDoctor={bookingDoctor}
          />
        </PatientModal>
      )}
    </>
  );
}

export default DoctorList;