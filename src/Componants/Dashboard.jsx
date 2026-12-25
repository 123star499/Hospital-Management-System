import React, { useEffect, useState } from "react";
import {
  FaUserMd,
  FaUsers,
  FaRupeeSign,
  FaCalendarCheck,
  FaPlus,
} from "react-icons/fa";
import DoctorData from "../Data/DoctorData";
import DashboardPatientCharts from "./DashboardPatientCharts";
import DoctorPieChart from "./DoctorPieChart";
import DoctorModal from "./DoctorModal";
import DoctorAddForm from "./DoctorAddForm";
import PatientModal from "./PatientModal";
import PatientForm from "./PatientForm";

function Dashboard({ setPage }) {
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState("recent");
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showPatientModal, setShowPatientModal] = useState(false);

  const loadData = () => {
    const savedDoctors = JSON.parse(localStorage.getItem("doctors"));
    if (savedDoctors && savedDoctors.length > 0) {
      setDoctors(savedDoctors);
    } else {
      setDoctors(DoctorData);
      localStorage.setItem("doctors", JSON.stringify(DoctorData));
    }

    const savedPatients = JSON.parse(localStorage.getItem("patients")) || [];
    setPatients(savedPatients);
  };

  useEffect(() => {
    loadData();
    window.addEventListener("storage", loadData);
    window.addEventListener("hospitalDataUpdated", loadData);

    return () => {
      window.removeEventListener("storage", loadData);
      window.removeEventListener("hospitalDataUpdated", loadData);
    };
  }, []);

  // Local today date (YYYY-MM-DD)
  const todayObj = new Date();
  const todayDate = [
    todayObj.getFullYear(),
    String(todayObj.getMonth() + 1).padStart(2, "0"),
    String(todayObj.getDate()).padStart(2, "0"),
  ].join("-");

  // Check if doctor is currently on shift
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

    const currentMinutes = todayObj.getHours() * 60 + todayObj.getMinutes();
    const startMinutes = parseTime(start);
    const endMinutes = parseTime(end);

    if (startMinutes < endMinutes) {
      return currentMinutes >= startMinutes && currentMinutes < endMinutes;
    }
    return currentMinutes >= startMinutes || currentMinutes < endMinutes;
  };

  // Calculations
  const totalRevenue = patients.reduce(
    (sum, p) => sum + (Number(p.fee) || 0),
    0
  );
  const activeDoctorsCount = doctors.filter((d) =>
    isDoctorActive(d.time)
  ).length;
  const todaysPatients = patients.filter(
    (p) => p.appointmentDate === todayDate
  );

  // Recent 8 patients (latest first)
  const recentPatients = [...patients].reverse().slice(0, 8);
  const displayedPatients =
    activeTab === "today" ? [...todaysPatients].reverse() : recentPatients;

  // Toggle appointment status inside table
  const handleStatusToggle = (appointmentId) => {
    const order = ["Confirmed", "Pending", "Completed"];
    const updatedPatients = patients.map((p) => {
      if (p.appointmentId === appointmentId) {
        const currentIndex = order.indexOf(p.appointmentStatus || "Confirmed");
        const nextStatus = order[(currentIndex + 1) % order.length];
        return { ...p, appointmentStatus: nextStatus };
      }
      return p;
    });

    setPatients(updatedPatients);
    localStorage.setItem("patients", JSON.stringify(updatedPatients));
    window.dispatchEvent(new Event("hospitalDataUpdated"));
  };

  // Save new patient from modal
  const handleAddPatient = (newPatient) => {
    const updatedPatients = [...patients, newPatient];
    setPatients(updatedPatients);
    localStorage.setItem("patients", JSON.stringify(updatedPatients));
    window.dispatchEvent(new Event("hospitalDataUpdated"));
    setShowPatientModal(false);
  };

  const statCards = [
    {
      title: "Total Doctors",
      value: doctors.length,
      subtext: `${activeDoctorsCount} active right now`,
      icon: <FaUserMd />,
      iconBg: "bg-blue-50 text-[#0F52BA]",
      barColor: "from-blue-500 to-cyan-500",
      onClick: () => setPage && setPage("doctorList"),
    },
    {
      title: "Total Patients",
      value: patients.length,
      subtext: `${todaysPatients.length} registered today`,
      icon: <FaUsers />,
      iconBg: "bg-emerald-50 text-emerald-600",
      barColor: "from-emerald-500 to-teal-500",
      onClick: () => setPage && setPage("patientList"),
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      subtext: "Consultation fees collected",
      icon: <FaRupeeSign />,
      iconBg: "bg-violet-50 text-violet-600",
      barColor: "from-violet-500 to-purple-500",
      onClick: () => setPage && setPage("patientList"),
    },
    {
      title: "Today's Appointments",
      value: todaysPatients.length,
      subtext: "Click table tab to view",
      icon: <FaCalendarCheck />,
      iconBg: "bg-amber-50 text-amber-600",
      barColor: "from-amber-500 to-orange-500",
      onClick: () => setActiveTab("today"),
    },
  ];

  const getStatusStyle = (status) => {
    if (status === "Completed")
      return "bg-blue-100 text-blue-700 hover:bg-blue-200";
    if (status === "Pending")
      return "bg-orange-100 text-orange-700 hover:bg-orange-200";
    return "bg-emerald-100 text-emerald-700 hover:bg-emerald-200";
  };

  return (
    <>
      <div className="min-h-screen bg-[#F3F5F9] p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Header & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
              Dashboard Overview
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Welcome back! Here is what is happening at your hospital today.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowDoctorModal(true)}
              className="flex items-center gap-2 rounded-xl border border-[#0F52BA] bg-white hover:bg-blue-50 text-[#0F52BA] px-4 py-2.5 text-sm font-semibold transition cursor-pointer"
            >
              <FaPlus className="text-xs" /> Add Doctor
            </button>

            <button
              type="button"
              onClick={() => setShowPatientModal(true)}
              className="flex items-center gap-2 rounded-xl bg-[#0F52BA] hover:bg-[#0B3D91] text-white px-4 py-2.5 text-sm font-semibold transition shadow-sm cursor-pointer"
            >
              <FaPlus className="text-xs" /> Add Patient
            </button>
          </div>
        </div>

        {/* Clickable Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {statCards.map((item, idx) => (
            <div
              key={idx}
              onClick={item.onClick}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between cursor-pointer select-none"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {item.title}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mt-2">
                    {item.value}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{item.subtext}</p>
                </div>

                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 ${item.iconBg}`}
                >
                  {item.icon}
                </div>
              </div>

              <div
                className={`h-1.5 rounded-full mt-5 bg-linear-to-r ${item.barColor}`}
              ></div>
            </div>
          ))}
        </div>

        {/* Side-by-Side Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
          <DashboardPatientCharts patients={patients} />
          <DoctorPieChart />
        </div>

        {/* Recent Patients / Today's Appointments Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setActiveTab("recent")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  activeTab === "recent"
                    ? "bg-white text-[#0F52BA] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Recent Patients
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("today")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  activeTab === "today"
                    ? "bg-white text-[#0F52BA] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Today's Appointments ({todaysPatients.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPage && setPage("patientList")}
              className="text-sm font-semibold text-[#0F52BA] hover:underline cursor-pointer w-fit"
            >
              View All Patients →
            </button>
          </div>

          <div className="overflow-x-auto">
            {displayedPatients.length === 0 ? (
              <div className="p-10 text-center text-slate-500 text-sm">
                {activeTab === "today"
                  ? "No appointments scheduled for today."
                  : "No patients registered yet."}
              </div>
            ) : (
              <table className="w-full min-w-3xl text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Appt. ID</th>
                    <th className="px-5 py-3.5 font-semibold">Patient</th>
                    <th className="px-5 py-3.5 font-semibold">Disease</th>
                    <th className="px-5 py-3.5 font-semibold">Doctor</th>
                    <th className="px-5 py-3.5 font-semibold">Date & Slot</th>
                    <th className="px-5 py-3.5 font-semibold">Fee</th>
                    <th className="px-5 py-3.5 font-semibold">
                      Status (Click to change)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {displayedPatients.map((patient, idx) => (
                    <tr
                      key={patient.appointmentId || idx}
                      className="hover:bg-slate-50/70 transition"
                    >
                      <td className="px-5 py-3.5 font-semibold text-[#0F52BA]">
                        {patient.appointmentId || "-"}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-800">
                          {patient.name || "-"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {patient.gender || "-"}, {patient.age || "-"} yrs •{" "}
                          {patient.group || "-"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">{patient.disease || "-"}</td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800">
                          {patient.doctor ? `Dr. ${patient.doctor}` : "-"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {patient.department || "-"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p>{patient.appointmentDate || "-"}</p>
                        <p className="text-xs text-slate-400">
                          {patient.timeSlot || "-"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        ₹{patient.fee || 0}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusToggle(patient.appointmentId)
                          }
                          title="Click to toggle status"
                          className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${getStatusStyle(
                            patient.appointmentStatus
                          )}`}
                        >
                          {patient.appointmentStatus || "Confirmed"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Add Doctor Modal */}
      {showDoctorModal && (
        <DoctorModal onClose={() => setShowDoctorModal(false)}>
          <DoctorAddForm
            onClose={() => setShowDoctorModal(false)}
            onDoctorAdded={loadData}
          />
        </DoctorModal>
      )}

      {/* Add Patient Modal */}
      {showPatientModal && (
        <PatientModal onClose={() => setShowPatientModal(false)}>
          <PatientForm onSave={handleAddPatient} />
        </PatientModal>
      )}
    </>
  );
}

export default Dashboard;