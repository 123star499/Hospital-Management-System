import React, { useEffect, useState } from "react";
import { PieChart } from "@mui/x-charts/PieChart";
import DoctorData from "../Data/DoctorData";

const DoctorPieChart = () => {
  const [chartData, setChartData] = useState([]);
  const [chartWidth, setChartWidth] = useState(400);

  useEffect(() => {
    const loadDoctors = () => {
      const savedDoctors = JSON.parse(localStorage.getItem("doctors"));
      const doctors =
        savedDoctors && savedDoctors.length > 0 ? savedDoctors : DoctorData;

      const specializationCount = doctors.reduce((acc, doctor) => {
        const spec = doctor.specialist || "Other";
        acc[spec] = (acc[spec] || 0) + 1;
        return acc;
      }, {});

      const data = Object.entries(specializationCount).map(
        ([label, value], index) => ({
          id: index,
          value,
          label,
        })
      );

      setChartData(data);
    };

    const handleResize = () => {
      if (window.innerWidth < 640) {
        setChartWidth(280); // mobile
      } else if (window.innerWidth < 1024) {
        setChartWidth(360); // tablet
      } else {
        setChartWidth(420); // desktop (fits cleanly side-by-side)
      }
    };

    loadDoctors();
    handleResize();

    window.addEventListener("resize", handleResize);
    window.addEventListener("storage", loadDoctors);
    window.addEventListener("hospitalDataUpdated", loadDoctors);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("storage", loadDoctors);
      window.removeEventListener("hospitalDataUpdated", loadDoctors);
    };
  }, []);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 h-full flex flex-col justify-between">
      <div className="mb-4">
        <h3 className="text-lg sm:text-xl font-bold text-slate-800">
          Doctors by Specialization
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Distribution across departments
        </p>
      </div>

      <div className="w-full flex items-center justify-center overflow-x-auto">
        {chartData.length > 0 ? (
          <PieChart
            width={chartWidth}
            height={280}
            series={[
              {
                data: chartData,
                innerRadius: 40,
                outerRadius: 95,
                paddingAngle: 2,
                cornerRadius: 4,
              },
            ]}
          />
        ) : (
          <p className="text-sm text-slate-500 py-16">
            No doctor data available.
          </p>
        )}
      </div>
    </div>
  );
};

export default DoctorPieChart;