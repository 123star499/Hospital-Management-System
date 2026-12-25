import React, { useState, useEffect } from "react";
import {
  FaHospital,
  FaDatabase,
  FaSlidersH,
  FaDownload,
  FaUpload,
  FaTrashAlt,
  FaSave,
  FaCheckCircle,
  FaExclamationTriangle,
  FaUserMd,
  FaUsers,
} from "react-icons/fa";
import DoctorData from "../Data/DoctorData";

function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const [statusMessage, setStatusMessage] = useState(null);

  const [hospitalInfo, setHospitalInfo] = useState({
    name: "Hospital Management System",
    phone: "",
    email: "",
    address: "",
    openingHours: "09:00 AM - 08:00 PM",
    emergencyPhone: "108",
  });

  const [stats, setStats] = useState({
    doctorsCount: 0,
    patientsCount: 0,
    storageKB: "0.0",
  });

  const showToast = (text, type = "success") => {
    setStatusMessage({ text, type });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const loadSettingsData = () => {
    const savedInfo = JSON.parse(localStorage.getItem("hospitalInfo"));
    if (savedInfo) {
      setHospitalInfo((prev) => ({ ...prev, ...savedInfo }));
    }

    const doctors = JSON.parse(localStorage.getItem("doctors")) || [];
    const patients = JSON.parse(localStorage.getItem("patients")) || [];

    const totalBytes = new Blob([
      localStorage.getItem("doctors") || "",
      localStorage.getItem("patients") || "",
      localStorage.getItem("hospitalInfo") || "",
    ]).size;

    setStats({
      doctorsCount: doctors.length,
      patientsCount: patients.length,
      storageKB: (totalBytes / 1024).toFixed(1),
    });
  };

  useEffect(() => {
    loadSettingsData();
    window.addEventListener("hospitalDataUpdated", loadSettingsData);
    window.addEventListener("storage", loadSettingsData);

    return () => {
      window.removeEventListener("hospitalDataUpdated", loadSettingsData);
      window.removeEventListener("storage", loadSettingsData);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHospitalInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveInfo = (e) => {
    e.preventDefault();
    localStorage.setItem("hospitalInfo", JSON.stringify(hospitalInfo));
    window.dispatchEvent(new Event("hospitalDataUpdated"));
    showToast("Hospital details saved successfully!");
  };

  const handleExportData = () => {
    const backup = {
      doctors: JSON.parse(localStorage.getItem("doctors")) || [],
      patients: JSON.parse(localStorage.getItem("patients")) || [],
      hospitalInfo: JSON.parse(localStorage.getItem("hospitalInfo")) || hospitalInfo,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hospital-backup-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Backup JSON file downloaded!");
  };

  const handleImportData = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.doctors) {
          localStorage.setItem("doctors", JSON.stringify(data.doctors));
        }
        if (data.patients) {
          localStorage.setItem("patients", JSON.stringify(data.patients));
        }
        if (data.hospitalInfo) {
          localStorage.setItem("hospitalInfo", JSON.stringify(data.hospitalInfo));
          setHospitalInfo((prev) => ({ ...prev, ...data.hospitalInfo }));
        }
        window.dispatchEvent(new Event("hospitalDataUpdated"));
        showToast("Backup data restored successfully!");
      } catch {
        showToast("Invalid JSON file. Please upload a valid backup.", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleResetData = () => {
    const confirmReset = window.confirm(
      "Are you sure? All patients will be deleted and doctors will reset to default data."
    );
    if (!confirmReset) return;

    localStorage.setItem("doctors", JSON.stringify(DoctorData));
    localStorage.setItem("patients", JSON.stringify([]));
    window.dispatchEvent(new Event("hospitalDataUpdated"));
    showToast("Demo data has been reset to default.");
  };

  const tabs = [
    { id: "general", label: "Hospital Profile", icon: <FaHospital /> },
    { id: "data", label: "Data & Backup", icon: <FaDatabase /> },
    { id: "preferences", label: "System Info", icon: <FaSlidersH /> },
  ];

  const labelStyle = "block text-xs font-semibold text-slate-600 mb-1.5";
  const inputStyle =
    "w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-[#0F52BA] transition";

  return (
    <div className="min-h-screen bg-[#F3F5F9] p-4 sm:p-6 lg:p-8">
      {/* Header + Inline Toast */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Settings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure hospital profile, local storage backup, and preferences
          </p>
        </div>

        {statusMessage && (
          <div
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm border ${
              statusMessage.type === "error"
                ? "bg-red-50 text-red-700 border-red-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {statusMessage.type === "error" ? (
              <FaExclamationTriangle />
            ) : (
              <FaCheckCircle />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Tab Menu */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-3 space-y-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? "bg-[#0F52BA] text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="text-base">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-9 space-y-6">
          {/* TAB 1: Hospital Profile */}
          {activeTab === "general" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0F52BA] flex items-center justify-center text-lg">
                  <FaHospital />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Hospital Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Basic details displayed across your management system
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveInfo} className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className={labelStyle}>Hospital Name</label>
                    <input
                      type="text"
                      name="name"
                      value={hospitalInfo.name}
                      onChange={handleChange}
                      className={inputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={hospitalInfo.phone}
                      onChange={handleChange}
                      placeholder="e.g. 9876543210"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>Emergency Helpline</label>
                    <input
                      type="text"
                      name="emergencyPhone"
                      value={hospitalInfo.emergencyPhone}
                      onChange={handleChange}
                      placeholder="e.g. 108 / 112"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={hospitalInfo.email}
                      onChange={handleChange}
                      placeholder="info@hospital.com"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>OPD Opening Hours</label>
                    <input
                      type="text"
                      name="openingHours"
                      value={hospitalInfo.openingHours}
                      onChange={handleChange}
                      placeholder="09:00 AM - 08:00 PM"
                      className={inputStyle}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelStyle}>Hospital Address</label>
                    <textarea
                      name="address"
                      rows="2"
                      value={hospitalInfo.address}
                      onChange={handleChange}
                      placeholder="Street, City, State, PIN Code"
                      className={inputStyle}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-[#0F52BA] hover:bg-[#0B3D91] text-white px-6 py-2.5 text-sm font-semibold transition shadow-sm cursor-pointer"
                  >
                    <FaSave /> Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: Data & Backup */}
          {activeTab === "data" && (
            <div className="space-y-6">
              {/* Storage Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#0F52BA] flex items-center justify-center text-lg">
                    <FaUserMd />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">
                      Saved Doctors
                    </p>
                    <h3 className="text-2xl font-bold text-slate-800">
                      {stats.doctorsCount}
                    </h3>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
                    <FaUsers />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">
                      Saved Patients
                    </p>
                    <h3 className="text-2xl font-bold text-slate-800">
                      {stats.patientsCount}
                    </h3>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg">
                    <FaDatabase />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">
                      Storage Used
                    </p>
                    <h3 className="text-2xl font-bold text-slate-800">
                      {stats.storageKB} KB
                    </h3>
                  </div>
                </div>
              </div>

              {/* Export / Import */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-lg font-bold text-slate-800 mb-1">
                  Backup & Restore
                </h2>
                <p className="text-sm text-slate-500 mb-5">
                  Download your browser localStorage data as a JSON file or restore from an earlier backup.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Export Data
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Save all doctors, patients, and hospital details to your PC.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportData}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-semibold transition cursor-pointer"
                    >
                      <FaDownload /> Download Backup (.json)
                    </button>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Import Data
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Restore records from a previously exported JSON file.
                      </p>
                    </div>
                    <label className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0F52BA] border border-blue-200 px-4 py-2.5 text-sm font-semibold transition cursor-pointer">
                      <FaUpload /> Upload Backup File
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleImportData}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="bg-red-50/70 rounded-2xl border border-red-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-red-700 flex items-center gap-2">
                    <FaExclamationTriangle /> Danger Zone
                  </h3>
                  <p className="text-xs text-red-600 mt-1">
                    Resetting will clear all patient records and restore the default doctor list.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResetData}
                  className="shrink-0 flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 text-sm font-semibold transition cursor-pointer"
                >
                  <FaTrashAlt /> Reset Demo Data
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: System Info */}
          {activeTab === "preferences" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-800">
                Application Details
              </h2>

              <div className="divide-y divide-slate-100 text-sm">
                <div className="py-3 flex items-center justify-between">
                  <span className="text-slate-500">Storage Engine</span>
                  <span className="font-semibold text-slate-800">
                    Browser localStorage
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="text-slate-500">Frontend Stack</span>
                  <span className="font-semibold text-slate-800">
                    React + Tailwind CSS
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="text-slate-500">Emergency Helpline</span>
                  <span className="font-semibold text-[#0F52BA]">
                    {hospitalInfo.emergencyPhone || "108"}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="text-slate-500">OPD Hours</span>
                  <span className="font-semibold text-slate-800">
                    {hospitalInfo.openingHours || "09:00 AM - 08:00 PM"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;