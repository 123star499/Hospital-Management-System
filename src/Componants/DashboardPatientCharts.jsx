import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';

function DashboardPatientCharts({ patients = [] }) {
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const groupCount = {};

  patients.forEach((p) => {
    // Support p.group or p.bloodGroup if field name varies
    const bg = p.group || p.bloodGroup;
    if (bg) {
      groupCount[bg] = (groupCount[bg] || 0) + 1;
    }
  });

  const chartData = bloodGroups.map((group) => ({
    group,
    count: groupCount[group] || 0,
  }));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 h-full">
      <div className="mb-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-800">
          Patients by Blood Group
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Distribution of registered patients
        </p>
      </div>

      <div className="w-full h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="group"
              tick={{ fill: '#475569', fontSize: 12 }}
              axisLine={{ stroke: '#CBD5E1' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, (dataMax) => Math.max(5, dataMax + 1)]}
              tick={{ fill: '#475569', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: '#F1F5F9' }}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                fontSize: '13px',
              }}
            />
            <Bar
              dataKey="count"
              name="Patients"
              fill="#0F52BA"
              radius={[6, 6, 0, 0]}
              barSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default DashboardPatientCharts;