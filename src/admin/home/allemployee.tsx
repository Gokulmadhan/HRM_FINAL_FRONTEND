import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { environment } from "../../environments/environment";

// Define the type for employee
interface Employee {
  id: number;
  name: string;
  role: string;
  employee_id: string;
  designation: string;
  department: string;
  team?: string;
}

interface FormData {
  email: string;
  name: string;
  department: string;
  designation: string;
  salary: number | undefined;
  password: string;
  employeeType: string;
}

const AllEmployees: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTeam, setFilterTeam] = useState("");
  const [filterDesignation, setFilterDesignation] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDeleteForm, setIsDeleteForm] = useState(false);
  const [deleteData, setDeleteData] = useState({ employeeId: "", email: "" });
  const [formData, setFormData] = useState<FormData>({
    email: "",
    name: "",
    department: "",
    designation: "",
    salary: undefined,
    password: "",
    employeeType: "Employee",
  });

  const itemsPerPage = 10;
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${environment.apiPort}/employees/get`)
      .then((response) => {
        setEmployees(response.data);
      })
      .catch((error) => {
        console.error("Error fetching employees:", error);
      });
  }, []);

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      searchQuery === "" ||
      employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.employee_id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTeam = filterTeam === "" || employee.team === filterTeam;
    const matchesDesignation =
      filterDesignation === "" || employee.designation === filterDesignation;

    return matchesSearch && matchesTeam && matchesDesignation;
  });

  const currentEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const viewEmployeeDetails = (employee: Employee) => {
    navigate(`/home/profile/${employee.employee_id}`);
  };

  const toggleDrawer = (isDelete: boolean) => {
    setIsDrawerOpen(!isDrawerOpen);
    setIsDeleteForm(isDelete);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDeleteInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDeleteData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    axios
      .post(`${environment.apiPort}/employees/create`, formData, {
        headers: {
          Authorization: localStorage.getItem("Authorization") || "",
        },
      })
      .then((response) => {
        setEmployees((prev) => [...prev, response.data]);
        toggleDrawer(false);
      })
      .catch((error) => {
        console.error("Error adding employee:", error);
      });
  };

  const handleDelete = (employeeId: string, email: string) => {
    axios
      .patch(
        `${environment.apiPort}/employees/delete-employee`,
        {},
        {
          params: { employee_id: employeeId },
          headers: {
            Authorization: localStorage.getItem("Authorization") || "",
          },
        }
      )
      .then((response) => {
        setEmployees((prev) =>
          prev.filter((emp) => emp.employee_id !== employeeId)
        );
        toggleDrawer(false);
      })
      .catch((error) => {
        console.error("Error deleting employee:", error);
      });
  };

  return (
    <div className="bg-white h-full px-8 py-6">
      <h2 className="text-2xl font-bold mb-4">All Employees</h2>

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name or Employee ID"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border px-4 py-2 rounded w-1/3"
        />
        <select
          value={filterTeam}
          onChange={(e) => setFilterTeam(e.target.value)}
          className="border px-4 py-2 rounded"
        >
          <option value="">All Teams</option>
          <option value="Development">Development</option>
          <option value="Marketing">Marketing</option>
          <option value="HR">HR</option>
        </select>
        <select
          value={filterDesignation}
          onChange={(e) => setFilterDesignation(e.target.value)}
          className="border px-4 py-2 rounded"
        >
          <option value="">All Designations</option>
          <option value="Software Engineer">Software Engineer</option>
          <option value="Manager">Manager</option>
          <option value="Intern">Intern</option>
          <option value="Employee">Employee</option>
        </select>
        <button
          onClick={() => toggleDrawer(false)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Add Employee
        </button>
        <button
          onClick={() => toggleDrawer(true)}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Delete Employee
        </button>
      </div>

      {/* Table */}
      <table className="table-auto w-full border-collapse border border-gray-200">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-4 py-2">S.No</th>
            <th className="border px-4 py-2">Employee ID</th>
            <th className="border px-4 py-2">Name</th>
            <th className="border px-4 py-2">Designation</th>
            <th className="border px-4 py-2">Department</th>
            <th className="border px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentEmployees.map((employee, index) => (
            <tr key={employee.employee_id}>
              <td className="border px-4 py-2">
                {index + 1 + (currentPage - 1) * itemsPerPage}
              </td>
              <td className="border px-4 py-2">{employee.employee_id}</td>
              <td className="border px-4 py-2">{employee.name}</td>
              <td className="border px-4 py-2">{employee.designation}</td>
              <td className="border px-4 py-2">{employee.department}</td>
              <td className="border px-4 py-2">
                <button
                  onClick={() => viewEmployeeDetails(employee)}
                  className="text-blue-500 hover:bg-blue-500 hover:text-white px-2 py-1 rounded"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-center items-center mt-4 gap-10">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className={`py-1 px-3 rounded ${
            currentPage === 1
              ? "bg-gray-300 text-gray-500"
              : "bg-blue-500 text-white hover:bg-blue-600"
          }`}
        >
          Previous
        </button>
        <span>{currentPage}</span>
        <button
          onClick={() =>
            setCurrentPage((prev) =>
              Math.min(prev + 1, Math.ceil(filteredEmployees.length / itemsPerPage))
            )
          }
          disabled={currentPage === Math.ceil(filteredEmployees.length / itemsPerPage)}
          className={`py-1 px-3 rounded ${
            currentPage === Math.ceil(filteredEmployees.length / itemsPerPage)
              ? "bg-gray-300 text-gray-500"
              : "bg-blue-500 text-white hover:bg-blue-600"
          }`}
        >
          Next
        </button>
      </div>

      {/* Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-end z-50">
          <div className="bg-white w-1/3 h-full p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{isDeleteForm ? "Delete Employee" : "Add Employee"}</h3>
              <button
                onClick={() => toggleDrawer(false)}
                className="text-red-500 hover:text-red-700 text-lg font-bold w-10"
              >
                &times;
              </button>
            </div>

            {isDeleteForm ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleDelete(deleteData.employeeId, deleteData.email);
                }}
              >
                <input
                  type="text"
                  name="employeeId"
                  placeholder="Employee ID"
                  value={deleteData.employeeId}
                  onChange={handleDeleteInputChange}
                  className="border px-4 py-2 rounded w-full mb-4"
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={deleteData.email}
                  onChange={handleDeleteInputChange}
                  className="border px-4 py-2 rounded w-full mb-4"
                  required
                />
                <button
                  type="submit"
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit}>
                {["email", "name", "department", "designation", "salary", "password"].map((field) => (
                  <input
                    key={field}
                    type={field === "salary" ? "number" : field === "password" ? "password" : "text"}
                    name={field}
                    placeholder={`Enter ${field}`}
                    value={(formData as any)[field]}
                    onChange={handleInputChange}
                    className="border px-4 py-2 rounded w-full mb-4"
                    required
                  />
                ))}
                <select
                  name="employeeType"
                  value={formData.employeeType}
                  onChange={handleInputChange}
                  className="border px-4 py-2 rounded w-full mb-4"
                >
                  <option value="Employee">Employee</option>
                  <option value="Intern">Intern</option>
                </select>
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

export default AllEmployees;
