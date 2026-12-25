import { useState } from "react";
import SideBar from "../Componants/SideBar";
import Navbar from "../Componants/Navbar";
import Dashboard from "../Componants/Dashboard";
import DoctorAddForm from "../Componants/DoctorAddForm";
import DoctorList from "../Componants/DoctorList";
import PatientList from "../Componants/PatientList";
import Settings from "../Componants/Settings";

function Hospital() {
  const [page, setPage] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen w-full flex bg-[#F3F5F9]">
      <SideBar
        page={page}
        setPage={setPage}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <main className="flex-1 min-w-0 overflow-y-auto">
        <Navbar setIsSidebarOpen={setIsSidebarOpen} />

        {page === "dashboard" && <Dashboard page={page} setPage={setPage} />}
        {page === "doctorAdd" && <DoctorAddForm />}
        {page === "doctorList" && <DoctorList />}
        {page === "patientList" && <PatientList />}
        {page === "settings" && <Settings />}
      </main>
    </div>
  );
}

export default Hospital;