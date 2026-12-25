# 🏥 Hospital Management System

A modern, responsive **Hospital Management System** built with **React**, **Vite**, **Tailwind CSS**, and **Recharts**, using browser `localStorage` for real-time data persistence and synchronization across modules.

## 🌐 Live Demo
**[View Live Application](https://hospital-management-system-sigma-red-93.vercel.app/)**

## ✨ Key Features

- **Interactive Dashboard:** Overview cards for appointments, doctors, patients, and revenue with side-by-side analytics charts powered by Recharts.
- **Doctor Management (`DoctorList`):**
  - Full CRUD operations (Add, Edit, Delete with confirmation).
  - Live **Active / Inactive** shift status badge based on current time.
  - Search by name/specialization, department filter dropdown, and pagination.
  - Direct **Book Now** button that opens the appointment form with doctor details pre-filled.
- **Patient Management (`PatientList`):**
  - Full CRUD operations (Add, Edit, Delete with confirmation).
  - Auto-generated unique **Appointment ID** (`APP-0001`, etc.) and doctor/date-wise **Token Numbers**.
  - Multi-filter search (by Patient Name, Disease, Doctor, or Appointment ID) and pagination.
- **Settings & Data Management:**
  - Export full backup as `.json`, import existing data, or reset to default.
- **Real-Time Sync:** Uses custom `hospitalDataUpdated` events alongside `localStorage` so Dashboard metrics, charts, and lists stay synchronized instantly.

## 🛠️ Tech Stack

- **Frontend:** React, Vite
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Icons:** React Icons / Lucide React
- **State & Storage:** React Hooks (`useState`, `useEffect`), `localStorage`
- **Deployment:** Vercel

## 🚀 Run Locally

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/123star499/Hospital-Management-System.git](https://github.com/123star499/Hospital-Management-System.git)
   cd Hospital-Management-System