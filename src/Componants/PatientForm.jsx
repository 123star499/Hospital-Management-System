import React, { useEffect, useState } from "react";

function PatientForm({
  onSave,
  preselectedDoctor = null,
  editingPatient = null,
}) {
  const [doctors, setDoctors] = useState([]);

  const getLocalToday = () => {
    const today = new Date();
    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
  };

  const [patient, setPatient] = useState({
    name: "",
    gender: "",
    age: "",
    disease: "",
    group: "",
    phone: "",
    address: "",
    doctor: "",
    department: "",
    appointmentDate: getLocalToday(),
    timeSlot: "",
    consultationFee: "",
    paymentMode: "",
  });

  useEffect(() => {
    const loadDoctors = () => {
      const savedDoctors = JSON.parse(localStorage.getItem("doctors")) || [];
      setDoctors(savedDoctors);
    };

    loadDoctors();
    window.addEventListener("storage", loadDoctors);
    window.addEventListener("hospitalDataUpdated", loadDoctors);

    return () => {
      window.removeEventListener("storage", loadDoctors);
      window.removeEventListener("hospitalDataUpdated", loadDoctors);
    };
  }, []);

  // Auto-fill for Edit Mode or DoctorList "Book Now" Mode
  useEffect(() => {
    if (editingPatient) {
      setPatient({
        name: editingPatient.name || "",
        gender: editingPatient.gender || "",
        age: editingPatient.age || "",
        disease: editingPatient.disease || "",
        group: editingPatient.group || "",
        phone: editingPatient.phone || "",
        address: editingPatient.address || "",
        doctor: editingPatient.doctor || "",
        department: editingPatient.department || "",
        appointmentDate: editingPatient.appointmentDate || getLocalToday(),
        timeSlot: editingPatient.timeSlot || "",
        consultationFee:
          editingPatient.fee || editingPatient.consultationFee || "",
        paymentMode: editingPatient.paymentMode || "",
      });
    } else if (preselectedDoctor) {
      setPatient((prev) => ({
        ...prev,
        doctor: preselectedDoctor.name || "",
        department: preselectedDoctor.department || "",
        timeSlot: preselectedDoctor.time || "",
        consultationFee: preselectedDoctor.fee || "",
      }));
    }
  }, [editingPatient, preselectedDoctor]);

  const diseaseDepartmentMap = {
    Fever: "Pediatrics",
    Diabetes: "Cardiology",
    Hypertension: "Cardiology",
    Asthma: "ENT",
    Migraine: "Neurology",
    "Heart Disease": "Cardiology",
    Dental: "Dental",
    Thyroid: "Gynecology",
    Dengue: "Pediatrics",
    "COVID-19": "ENT",
    Other: "Pediatrics",
  };

  const filteredDoctors = doctors.filter(
    (doctor) => doctor.department === diseaseDepartmentMap[patient.disease]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "disease") {
      // Agar "Book Now" ya "Edit" se doctor pehle se selected hai, toh use reset mat karo
      if (preselectedDoctor) {
        setPatient((prev) => ({ ...prev, disease: value }));
        return;
      }

      setPatient((prev) => ({
        ...prev,
        disease: value,
        doctor: "",
        department: "",
        timeSlot: "",
        consultationFee: "",
      }));
      return;
    }

    if (name === "doctor") {
      const selectedDoctor = doctors.find((doctor) => doctor.name === value);

      setPatient((prev) => ({
        ...prev,
        doctor: value,
        department: selectedDoctor ? selectedDoctor.department : "",
        timeSlot: selectedDoctor ? selectedDoctor.time : "",
        consultationFee: selectedDoctor ? selectedDoctor.fee : "",
      }));
      return;
    }

    setPatient((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const generateAppointmentId = () => {
    const patients = JSON.parse(localStorage.getItem("patients")) || [];

    const existingNums = patients
      .map((p) => {
        const match = (p.appointmentId || "").match(/\d+/);
        return match ? Number(match[0]) : 0;
      })
      .filter((num) => !isNaN(num));

    const nextNumber =
      existingNums.length > 0 ? Math.max(...existingNums) + 1 : 1;
    return `APP-${String(nextNumber).padStart(4, "0")}`;
  };

  const generateTokenNumber = (doctorName, appointmentDate) => {
    const patients = JSON.parse(localStorage.getItem("patients")) || [];

    const sameDoctorSameDate = patients.filter(
      (p) => p.doctor === doctorName && p.appointmentDate === appointmentDate
    );

    if (sameDoctorSameDate.length === 0) return 1;

    const existingTokens = sameDoctorSameDate
      .map((p) => Number(p.tokenNo))
      .filter((token) => !isNaN(token));

    const highestToken =
      existingTokens.length > 0 ? Math.max(...existingTokens) : 0;
    return highestToken + 1;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const finalPatient = editingPatient
      ? {
          ...editingPatient,
          ...patient,
          fee: patient.consultationFee,
          updatedAt: new Date().toISOString(),
        }
      : {
          ...patient,
          appointmentId: generateAppointmentId(),
          tokenNo: generateTokenNumber(patient.doctor, patient.appointmentDate),
          fee: patient.consultationFee,
          appointmentStatus: "Confirmed",
          createdAt: new Date().toISOString(),
        };

    onSave(finalPatient);
    window.dispatchEvent(new Event("hospitalDataUpdated"));

    setPatient({
      name: "",
      gender: "",
      age: "",
      disease: "",
      group: "",
      phone: "",
      address: "",
      doctor: "",
      department: "",
      appointmentDate: getLocalToday(),
      timeSlot: "",
      consultationFee: "",
      paymentMode: "",
    });
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 bg-white outline-none focus:ring-2 focus:ring-[#0F52BA]";

  const readOnlyClass =
    "w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-700 outline-none cursor-not-allowed";

  return (
    <form
      onSubmit={handleSubmit}
      className="max-h-[75vh] overflow-y-auto pr-1 sm:pr-2 space-y-6"
    >
      {/* Patient Details */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-3">
          Patient Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Patient Name
            </label>
            <input
              type="text"
              name="name"
              value={patient.name}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter patient name"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Gender
            </label>
            <select
              name="gender"
              value={patient.gender}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Age
            </label>
            <input
              type="number"
              name="age"
              value={patient.age}
              onChange={handleChange}
              className={inputClass}
              min="1"
              max="120"
              placeholder="Enter age"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Blood Group
            </label>
            <select
              name="group"
              value={patient.group}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Blood Group</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={patient.phone}
              onChange={handleChange}
              className={inputClass}
              placeholder="10-digit number"
              maxLength="10"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Disease
            </label>
            <select
              name="disease"
              value={patient.disease}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Disease</option>
              <option value="Fever">Fever</option>
              <option value="Dental">Dental</option>
              <option value="Diabetes">Diabetes</option>
              <option value="Hypertension">Hypertension</option>
              <option value="Asthma">Asthma</option>
              <option value="Migraine">Migraine</option>
              <option value="Heart Disease">Heart Disease</option>
              <option value="Thyroid">Thyroid</option>
              <option value="Dengue">Dengue</option>
              <option value="COVID-19">COVID-19</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {!preselectedDoctor &&
            patient.disease &&
            diseaseDepartmentMap[patient.disease] && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Select Doctor
                </label>
                <select
                  name="doctor"
                  value={patient.doctor}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select Doctor</option>
                  {filteredDoctors.length === 0 ? (
                    <option value="" disabled>
                      No doctor available
                    </option>
                  ) : (
                    filteredDoctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.name}>
                        Dr. {doctor.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}

          {preselectedDoctor && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Doctor
              </label>
              <input
                type="text"
                value={patient.doctor ? `Dr. ${patient.doctor}` : ""}
                readOnly
                className={readOnlyClass}
              />
            </div>
          )}

          {patient.doctor && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Department
              </label>
              <input
                type="text"
                value={patient.department}
                readOnly
                className={readOnlyClass}
              />
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Address
            </label>
            <input
              type="text"
              name="address"
              value={patient.address}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter address"
              required
            />
          </div>
        </div>
      </div>

      {/* Appointment Details */}
      <div className="border-t border-slate-200 pt-5">
        <h3 className="text-lg font-bold text-slate-800 mb-3">
          Appointment Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Appointment Date
            </label>
            <input
              type="date"
              name="appointmentDate"
              value={patient.appointmentDate}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Time Slot
            </label>
            <input
              type="text"
              value={patient.timeSlot}
              readOnly
              placeholder="Doctor time slot"
              className={readOnlyClass}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Consultation Fee
            </label>
            <input
              type="text"
              value={
                patient.consultationFee ? `₹${patient.consultationFee}` : ""
              }
              readOnly
              placeholder="Auto calculated"
              className={readOnlyClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Payment Mode
            </label>
            <select
              name="paymentMode"
              value={patient.paymentMode}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Payment Mode</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>
          </div>
        </div>
      </div>

      <div className="pt-1 pb-2">
        <button
          type="submit"
          className="w-full rounded-xl bg-[#0F52BA] py-3 text-white font-semibold hover:bg-[#0B3D91] transition shadow-sm cursor-pointer"
        >
          {editingPatient ? "Update Patient Details" : "Save Patient & Appointment"}
        </button>
      </div>
    </form>
  );
}

export default PatientForm;