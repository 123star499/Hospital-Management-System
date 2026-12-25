import React, { useEffect, useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import Search from "./Search";
import PatientModal from "./PatientModal";
import PatientForm from "./PatientForm";

function PatientList() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchBy, setSearchBy] = useState("name");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 12;

  useEffect(() => {
    const loadPatients = () => {
      const data = JSON.parse(localStorage.getItem("patients")) || [];
      setPatients(data);
    };

    loadPatients();

    window.addEventListener("storage", loadPatients);
    window.addEventListener("hospitalDataUpdated", loadPatients);

    return () => {
      window.removeEventListener("storage", loadPatients);
      window.removeEventListener("hospitalDataUpdated", loadPatients);
    };
  }, []);

  const handleSavePatient = (savedPatient) => {
    let updatedPatients;

    if (editingPatient) {
      updatedPatients = patients.map((p) =>
        p.appointmentId === savedPatient.appointmentId ? savedPatient : p
      );
    } else {
      updatedPatients = [...patients, savedPatient];
    }

    setPatients(updatedPatients);
    localStorage.setItem("patients", JSON.stringify(updatedPatients));
    window.dispatchEvent(new Event("hospitalDataUpdated"));
    setIsModalOpen(false);
    setEditingPatient(null);
  };

  const handleDeletePatient = (patient) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete patient "${patient.name}" (${patient.appointmentId})?`
    );
    if (!confirmDelete) return;

    const updatedPatients = patients.filter(
      (p) => p.appointmentId !== patient.appointmentId
    );
    setPatients(updatedPatients);
    localStorage.setItem("patients", JSON.stringify(updatedPatients));
    window.dispatchEvent(new Event("hospitalDataUpdated"));
  };

  const filteredPatients = patients.filter((patient) => {
    let value = "";

    if (searchBy === "name") {
      value = patient.name || "";
    } else if (searchBy === "disease") {
      value = patient.disease || "";
    } else if (searchBy === "doctor") {
      value = patient.doctor || "";
    } else if (searchBy === "appointmentId") {
      value = patient.appointmentId || "";
    }

    return value.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);

  const currentPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, searchBy]);

  return (
    <div className="bg-[#F3F5F9] min-h-screen p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Patient List
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Total {filteredPatients.length} patient
            {filteredPatients.length !== 1 ? "s" : ""} found
          </p>
        </div>

        <button
          onClick={() => {
            setEditingPatient(null);
            setIsModalOpen(true);
          }}
          className="rounded-xl bg-[#0F52BA] px-5 py-2.5 text-white font-semibold hover:bg-[#0B3D91] transition shadow-sm cursor-pointer"
        >
          + Add Patient
        </button>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="w-full md:flex-1">
            <Search
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              placeholder={
                searchBy === "name"
                  ? "Search by Patient Name"
                  : searchBy === "disease"
                  ? "Search by Disease"
                  : searchBy === "doctor"
                  ? "Search by Doctor"
                  : "Search by Appointment ID"
              }
            />
          </div>

          <div className="w-full md:w-64">
            <select
              value={searchBy}
              onChange={(e) => setSearchBy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-[#0F52BA]"
            >
              <option value="name">Patient Name</option>
              <option value="disease">Disease</option>
              <option value="doctor">Doctor</option>
              <option value="appointmentId">Appointment ID</option>
            </select>
          </div>
        </div>
      </div>

      {/* Patient Cards Grid */}
      {filteredPatients.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center text-slate-500">
          No Patients Found
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {currentPatients.map((patient, index) => (
              <div
                key={patient.appointmentId || index}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col h-full"
              >
                {/* Card Header */}
                <div className="bg-[#0F52BA] px-4 py-3 shrink-0">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-blue-100">
                        Appointment ID
                      </p>
                      <p className="text-base font-bold text-white">
                        {patient.appointmentId || "-"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right mr-1">
                        <p className="text-[11px] text-blue-100">Token</p>
                        <p className="text-lg font-bold text-white">
                          {patient.tokenNo || "-"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingPatient(patient);
                          setIsModalOpen(true);
                        }}
                        className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white hover:text-[#0F52BA] text-white flex items-center justify-center transition cursor-pointer"
                        aria-label="Edit patient"
                        title="Edit patient"
                      >
                        <FiEdit2 size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePatient(patient)}
                        className="w-8 h-8 rounded-lg bg-white/15 hover:bg-red-500 text-white flex items-center justify-center transition cursor-pointer"
                        aria-label="Delete patient"
                        title="Delete patient"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400 uppercase tracking-wide">
                          Patient
                        </p>
                        <h2 className="text-lg font-bold text-slate-800 truncate">
                          {patient.name || "-"}
                        </h2>
                      </div>

                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          patient.appointmentStatus === "Confirmed"
                            ? "bg-emerald-100 text-emerald-700"
                            : patient.appointmentStatus === "Completed"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {patient.appointmentStatus || "Pending"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-3">
                      <div>
                        <p className="text-[11px] text-slate-400">Gender</p>
                        <p className="text-sm font-semibold text-slate-600">
                          {patient.gender || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">Age</p>
                        <p className="text-sm font-semibold text-slate-600">
                          {patient.age || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">
                          Blood Group
                        </p>
                        <p className="text-sm font-semibold text-slate-600">
                          {patient.group || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">Phone</p>
                        <p className="text-sm font-semibold text-slate-600 truncate">
                          {patient.phone || "-"}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3 mb-3">
                      <p className="text-[11px] text-slate-400">Disease</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {patient.disease || "-"}
                      </p>
                    </div>

                    <div className="mb-3">
                      <p className="text-[11px] text-slate-400">Doctor</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {patient.doctor ? `Dr. ${patient.doctor}` : "-"}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {patient.department || "-"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-[11px] text-slate-400">
                          Appointment Date
                        </p>
                        <p className="text-sm font-semibold text-slate-600 truncate">
                          {patient.appointmentDate || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">Time Slot</p>
                        <p className="text-sm font-semibold text-slate-600 truncate">
                          {patient.timeSlot || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">Fee</p>
                        <p className="text-sm font-bold text-[#0F52BA]">
                          ₹{patient.fee || 0}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">
                          Payment Mode
                        </p>
                        <p className="text-sm font-semibold text-slate-600 truncate">
                          {patient.paymentMode || "-"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 mt-3 pt-3">
                    <p className="text-[11px] text-slate-400">Address</p>
                    <p className="text-xs font-medium text-slate-600 line-clamp-2">
                      {patient.address || "-"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 p-5 mt-6 flex-wrap">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 hover:bg-[#0F52BA] hover:text-white transition cursor-pointer"
              >
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, index) => (
                <button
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

      {isModalOpen && (
        <PatientModal
          title={
            editingPatient
              ? `Edit Patient — ${editingPatient.appointmentId}`
              : "Add Patient"
          }
          onClose={() => {
            setIsModalOpen(false);
            setEditingPatient(null);
          }}
        >
          <PatientForm
            onSave={handleSavePatient}
            editingPatient={editingPatient}
          />
        </PatientModal>
      )}
    </div>
  );
}

export default PatientList;