import React, { useMemo, useState } from "react";

const PayrollPage: React.FC = () => {
  interface Employee {
    empId: string;
    empName: string;
    designation: string;
    team: string;
    salary: number;
    month: string;
  }

  const [rowData, setRowData] = useState<Employee[]>([
    {
      empId: "E001",
      empName: "John Doe",
      designation: "Software Engineer",
      team: "IT",
      salary: 10000,
      month: "2025-01",
    },
    {
      empId: "E002",
      empName: "Jane Smith",
      designation: "QA Analyst",
      team: "Marketing",
      salary: 12000,
      month: "2025-01",
    },
    {
      empId: "E003",
      empName: "Mike Johnson",
      designation: "Project Manager",
      team: "Management",
      salary: 15000,
      month: "2025-01",
    },
    {
      empId: "E004",
      empName: "Emily Davis",
      designation: "Designer",
      team: "IT",
      salary: 9000,
      month: "2025-01",
    },
  ]);

  const [filterTeam, setFilterTeam] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterMonth, setFilterMonth] = useState<string>("");
  const [filterPeriod, setFilterPeriod] = useState<string>("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDeleteForm, setIsDeleteForm] = useState(false);
  const [formData, setFormData] = useState<Employee>({
    empId: "",
    empName: "",
    designation: "",
    team: "",
    salary: 0,
    month: "",
  });
  const [deleteData, setDeleteData] = useState({ empId: "" });

  // Filtered Data
  const filteredData = useMemo(() => {
    return rowData.filter((row) => {
      const matchesTeam = filterTeam ? row.team === filterTeam : true;
      const matchesSearch =
        searchTerm
          ? row.empName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            row.empId.toLowerCase().includes(searchTerm.toLowerCase())
          : true;
      const matchesMonth = filterMonth ? row.month === filterMonth : true;

      let matchesPeriod = true;
      if (filterPeriod === "quarterly") {
        const month = parseInt(row.month.split("-")[1]);
        matchesPeriod = month >= 1 && month <= 3; // Quarter 1 (Jan-Mar)
      } else if (filterPeriod === "half-yearly") {
        const month = parseInt(row.month.split("-")[1]);
        matchesPeriod = month >= 1 && month <= 6; // First Half (Jan-Jun)
      } else if (filterPeriod === "annually") {
        // All months are valid for the annual period
        matchesPeriod = true;
      }

      return matchesTeam && matchesSearch && matchesMonth && matchesPeriod;
    });
  }, [filterTeam, searchTerm, filterMonth, filterPeriod, rowData]);

  // Calculate totals
  const totalSalary = filteredData.reduce((acc, row) => acc + row.salary, 0);
  const totalItSalary = filteredData
    .filter((row) => row.team === "IT")
    .reduce((acc, row) => acc + row.salary, 0);
  const totalMarketingSalary = filteredData
    .filter((row) => row.team === "Marketing")
    .reduce((acc, row) => acc + row.salary, 0);
  const totalOtherTeamSalary = filteredData
    .filter((row) => row.team !== "IT" && row.team !== "Marketing")
    .reduce((acc, row) => acc + row.salary, 0);

  const toggleDrawer = (isDelete: boolean = false) => {
    setIsDeleteForm(isDelete);
    setIsDrawerOpen(!isDrawerOpen);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleDeleteInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setDeleteData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRowData((prevState) => [...prevState, formData]);
    setIsDrawerOpen(!isDrawerOpen);
  };

  const handleDeleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRowData((prevState) =>
      prevState.filter((employee) => employee.empId !== deleteData.empId)
    );
    setIsDrawerOpen(!isDrawerOpen);
  };

  return (
    <div className="bg-white px-8 py-6 min-h-screen">
      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="p-4 border-2 rounded-lg border-yellow-600">
          <h3 className="font-bold text-lg text-yellow-600">Total Employees</h3>
          <p className="text-2xl font-bold mt-2">{filteredData.length}</p>
        </div>
        <div className="p-4 border-2 rounded-lg border-green-600">
          <h3 className="font-bold text-lg text-green-600">Overall Salary</h3>
          <p className="text-2xl font-bold mt-2">₹{totalSalary}</p>
        </div>
        <div className="p-4 border-2 rounded-lg border-blue-600">
          <h3 className="font-bold text-lg text-blue-600">IT Team Salary</h3>
          <p className="text-2xl font-bold mt-2">₹{totalItSalary}</p>
        </div>
        <div className="p-4 border-2 rounded-lg border-red-600">
          <h3 className="font-bold text-lg text-red-600">Marketing Team Salary</h3>
          <p className="text-2xl font-bold mt-2">₹{totalMarketingSalary}</p>
        </div>
        <div className="p-4 border-2 rounded-lg border-gray-600">
          <h3 className="font-bold text-lg text-gray-600">Other Team Salary</h3>
          <p className="text-2xl font-bold mt-2">₹{totalOtherTeamSalary}</p>
        </div>
      </div>

      {/* Search Filters Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 border-2 rounded-lg border-yellow-600">
          <h3 className="font-bold text-lg text-yellow-600">Search by Name/ID</h3>
          <input
            type="text"
            placeholder="Enter name or ID"
            className="mt-2 border rounded px-2 py-1 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="p-4 border-2 rounded-lg border-blue-600">
          <h3 className="font-bold text-lg text-blue-600">Filter by Month</h3>
          <input
            type="month"
            className="mt-2 border rounded px-2 py-1 w-full"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          />
        </div>
        <div className="p-4 border-2 rounded-lg border-green-600">
          <h3 className="font-bold text-lg text-green-600">Filter by Team</h3>
          <select
            className="mt-2 border rounded px-2 py-1 w-full"
            value={filterTeam}
            onChange={(e) => setFilterTeam(e.target.value)}
          >
            <option value="">All Teams</option>
            {Array.from(new Set(rowData.map((row) => row.team))).map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </div>
        <div className="p-4 border-2 rounded-lg border-purple-600">
          <h3 className="font-bold text-lg text-purple-600">Filter by Period</h3>
          <select
            className="mt-2 border rounded px-2 py-1 w-full"
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value)}
          >
            <option value="">All Periods</option>
            <option value="quarterly">Quarterly</option>
            <option value="half-yearly">Half-Yearly</option>
            <option value="annually">Annually</option>
          </select>
        </div>
      </div>

      {/* Simple HTML Table */}
      <table className="table-auto w-full border-collapse border">
        <thead>
          <tr>
            <th className="border px-4 py-2">Employee ID</th>
            <th className="border px-4 py-2">Employee Name</th>
            <th className="border px-4 py-2">Designation</th>
            <th className="border px-4 py-2">Team</th>
            <th className="border px-4 py-2">Salary (INR)</th>
            <th className="border px-4 py-2">Month</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((row) => (
            <tr key={row.empId}>
              <td className="border px-4 py-2">{row.empId}</td>
              <td className="border px-4 py-2">{row.empName}</td>
              <td className="border px-4 py-2">{row.designation}</td>
              <td className="border px-4 py-2">{row.team}</td>
              <td className="border px-4 py-2">{row.salary}</td>
              <td className="border px-4 py-2">{row.month}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Add/Delete Employee Buttons */}
      <div className="flex gap-4 mt-6">
        <button
          type="button"
          onClick={() => toggleDrawer(false)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Add Employee
        </button>
        <button
          type="button"
          onClick={() => toggleDrawer(true)}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Delete Employee
        </button>
      </div>

      {/* Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-end z-50">
          <div className="bg-white w-1/3 h-full p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{isDeleteForm ? "Delete Employee" : "Add Employee"}</h3>
              <button
                onClick={() => toggleDrawer()}
                className="text-red-500 hover:text-red-700 text-lg font-bold w-10"
              >
                &times;
              </button>
            </div>
            {isDeleteForm ? (
              <form onSubmit={handleDeleteSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Employee ID</label>
                  <input
                    type="text"
                    name="empId"
                    value={deleteData.empId}
                    onChange={handleDeleteInputChange}
                    className="border px-4 py-2 rounded w-full"
                    placeholder="Enter Employee ID"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Employee ID</label>
                  <input
                    type="text"
                    name="empId"
                    value={formData.empId}
                    onChange={handleInputChange}
                    className="border px-4 py-2 rounded w-full"
                    placeholder="Enter Employee ID"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Employee Name</label>
                  <input
                    type="text"
                    name="empName"
                    value={formData.empName}
                    onChange={handleInputChange}
                    className="border px-4 py-2 rounded w-full"
                    placeholder="Enter Employee Name"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Designation</label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    className="border px-4 py-2 rounded w-full"
                    placeholder="Enter Designation"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Team</label>
                  <input
                    type="text"
                    name="team"
                    value={formData.team}
                    onChange={handleInputChange}
                    className="border px-4 py-2 rounded w-full"
                    placeholder="Enter Team"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Salary</label>
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleInputChange}
                    className="border px-4 py-2 rounded w-full"
                    placeholder="Enter Salary"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Month</label>
                  <input
                    type="month"
                    name="month"
                    value={formData.month}
                    onChange={handleInputChange}
                    className="border px-4 py-2 rounded w-full"
                    placeholder="Enter Month"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  Save
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollPage;
