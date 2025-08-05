import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import { environment } from "../../environments/environment";

interface RowData {
  employee_id: string;
  name?: string;
  designation?: string;
  department?: string;
  status: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
}

const AttendancePage: React.FC = () => {
  const [rowData, setRowData] = useState<RowData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [daysInMonth, setDaysInMonth] = useState<number | null>(null);
  const [filterTeam, setFilterTeam] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterType, setFilterType] = useState("daily");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchAttendanceData = async () => {
    try {
      setLoading(true);
      setError(null);
      let url = `${environment.apiPort}/attendance/`;
      const today = new Date().toISOString().split("T")[0];

      if (filterType === "daily") {
        url += `get-today-attendance`;
      } else if (filterType === "monthly") {
        const [year, month] = today.split("-");
        url += `get-monthly-attendance?employee_id=all&month=${month}&year=${year}`;
      } else if (filterType === "weekly") {
        url += `get-weekly-attendance`;
      } else if (filterType === "custom" && startDate && endDate) {
        url += `get-custom-attendance?start=${startDate}&end=${endDate}`;
      } else {
        setRowData([]);
        return;
      }

      const response = await axios.get(url);

      // 🔄 Monthly format
      if (filterType === "monthly" && response.data.records) {
        setRowData(response.data.records);
        setDaysInMonth(response.data.daysInMonth || null);
      } else {
        setRowData(response.data);
        setDaysInMonth(null);
      }
    } catch (err) {
      setError("Failed to fetch attendance data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (filterType !== "custom") {
      fetchAttendanceData();
    }
  }, [filterType]);

  const filteredData = useMemo(() => {
    return rowData.filter((row) => {
      const matchesTeam = filterTeam ? row.department === filterTeam : true;
      const matchesSearch = searchTerm
        ? (row.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (row.employee_id || "").toLowerCase().includes(searchTerm.toLowerCase())
        : true;
      const matchesDate = filterDate ? row.date === filterDate : true;
      const matchesStatus = filterStatus ? row.status === filterStatus : true;
      return matchesTeam && matchesSearch && matchesDate && matchesStatus;
    });
  }, [filterTeam, searchTerm, filterDate, filterStatus, rowData]);

  const totalPresent = filteredData.filter((row) => row.status === "Present").length;
  const totalAbsent = filteredData.filter((row) => row.status === "Absent").length;

  return (
    <div className="min-h-screen px-8 py-6 bg-gradient-to-b from-purple-600 via-violet-700 to-indigo-800 text-white">
      {loading ? (
        <div className="text-center text-xl font-semibold">Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <SummaryCard label="Total Records" value={rowData.length} />
            <SummaryCard label="Present" value={totalPresent} color="green-400" />
            <SummaryCard label="Absent" value={totalAbsent} color="red-400" />
            <FilterSelect
              label="Attendance Type"
              value={filterType}
              onChange={setFilterType}
              options={["daily", "weekly", "monthly", "custom"]}
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <FilterSelect
              label="Filter by Team"
              value={filterTeam}
              onChange={setFilterTeam}
              options={Array.from(new Set(rowData.map((row) => row.department ?? "")))}
            />
            <FilterInput
              label="Search by Name/ID"
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search..."
            />
            <FilterDate label="Filter by Date" value={filterDate} onChange={setFilterDate} />
            <FilterSelect
              label="Filter by Status"
              value={filterStatus}
              onChange={setFilterStatus}
              options={["Present", "Absent"]}
            />
          </div>

          {/* Custom date range filter */}
          {filterType === "custom" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <FilterDate label="Start Date" value={startDate} onChange={setStartDate} />
                <FilterDate label="End Date" value={endDate} onChange={setEndDate} />
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      if (startDate && endDate) fetchAttendanceData();
                    }}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded w-full"
                  >
                    Apply Filter
                  </button>
                </div>
              </div>
              {(!startDate || !endDate) && (
                <p className="text-yellow-300 mb-4">
                  Please select both start and end dates to apply custom filter.
                </p>
              )}
            </>
          )}

          {/* 🟢 Show Days in Month */}
          {filterType === "monthly" && daysInMonth && (
            <div className="text-lg font-semibold text-white mb-4">
              Days in selected month: {daysInMonth}
            </div>
          )}

          {/* Table */}
          <div className="bg-white/10 border border-white/20 rounded-lg shadow overflow-x-auto mb-10">
            <table className="w-full text-sm">
              <thead className="bg-white/10 text-white">
                <tr>
                  <th className="px-4 py-2">Employee ID</th>
                  <th className="px-4 py-2">Name</th>
                  <th className="px-4 py-2">Designation</th>
                  <th className="px-4 py-2">Team</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2">Check-in</th>
                  <th className="px-4 py-2">Check-out</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row, index) => (
                  <tr key={index} className="border-t border-white/10">
                    <td className="px-4 py-2">{row.employee_id || "-"}</td>
                    <td className="px-4 py-2">{row.name || "-"}</td>
                    <td className="px-4 py-2">{row.designation || "-"}</td>
                    <td className="px-4 py-2">{row.department || "-"}</td>
                    <td className={`px-4 py-2 ${row.status === "Present" ? "text-green-400" : "text-red-400"}`}>
                      {row.status || "-"}
                    </td>
                    <td className="px-4 py-2">{row.date || "-"}</td>
                    <td className="px-4 py-2">{row.checkIn || "-"}</td>
                    <td className="px-4 py-2">{row.checkOut || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

// Reusable Components
const SummaryCard = ({ label, value, color = "white" }: { label: string; value: number; color?: string }) => (
  <div className="bg-white/10 border border-white/20 p-4 rounded-lg text-center shadow">
    <h3 className={`font-bold text-lg ${color !== "white" ? `text-${color}` : ""}`}>{label}</h3>
    <p className="text-2xl font-bold mt-2">{value}</p>
  </div>
);

const FilterSelect = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
}) => (
  <div className="bg-white/10 border border-white/20 p-4 rounded-lg">
    <label className="block font-bold text-sm mb-2">{label}</label>
    <select
      className="bg-transparent border border-white text-white px-3 py-2 rounded w-full"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" className="text-black">
        All
      </option>
      {options.map(
        (opt) =>
          opt && (
            <option key={opt} value={opt} className="text-black">
              {opt}
            </option>
          )
      )}
    </select>
  </div>
);

const FilterInput = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) => (
  <div className="bg-white/10 border border-white/20 p-4 rounded-lg">
    <label className="block font-bold text-sm mb-2">{label}</label>
    <input
      type="text"
      placeholder={placeholder}
      className="bg-transparent border border-white text-white px-3 py-2 rounded w-full"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

const FilterDate = ({ label, value, onChange }: { label: string; value: string; onChange: (val: string) => void }) => (
  <div className="bg-white/10 border border-white/20 p-4 rounded-lg">
    <label className="block font-bold text-sm mb-2">{label}</label>
    <input
      type="date"
      className="bg-transparent border border-white text-white px-3 py-2 rounded w-full"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export default AttendancePage;
