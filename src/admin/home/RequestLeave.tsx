import React, { useState, useEffect } from "react";
import axios from "axios";
import { environment } from "../../environments/environment";
import { Select, message } from "antd";
import dayjs from "dayjs";

interface LeaveRequest {
  _id: string; // Changed from number to string
  employeeId: string;
  employeeName: string;
  leaveType: string;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: string;
}

const RequestLeave: React.FC = () => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [filterMonth, setFilterMonth] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Fetch leave requests on component mount
  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  // Set current month for filtering
  useEffect(() => {
    const currentMonth = new Date().toISOString().split("-")[1];
    setFilterMonth(currentMonth);
  }, []);

  // Fetch leave requests from the backend
  const fetchLeaveRequests = async () => {
    try {
      const response = await axios.get(`${environment.apiPort}/leaveRequest/get-leaves`);
      // console.log("Fetched Data:", response.data);
      setLeaveRequests(response.data);
    } catch (error) {
      console.error("Error fetching leave requests:", error);
      message.error("Failed to fetch leave requests");
    }
  };

  // Update leave request status
  const updateLeaveRequestStatus = async (id: string, newStatus: string) => {
    try {
      // console.log(`Updating leave ID: ${id} to status: ${newStatus}`);
      await axios.put(`${environment.apiPort}/leaveRequest/update-leaves/${id}`, { status: newStatus });
      setLeaveRequests((prev) =>
        prev.map((request) =>
          request._id === id ? { ...request, status: newStatus } : request
        )
      );
      message.success(`Leave status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating leave request status:", error);
      message.error("Failed to update status");
    }
  };

  // Handle status change from dropdown
  const handleStatusChange = (id: string, newStatus: string) => {
    console.log(`Status change triggered for ID: ${id} to ${newStatus}`);

    // Prevent status change if the leave request is already approved
    const leaveRequest = leaveRequests.find((request) => request._id === id);
    if (leaveRequest && leaveRequest.status === "Approved") {
      message.warning("This leave request has already been approved and cannot be changed.");
      return;
    }

    updateLeaveRequestStatus(id, newStatus);
  };

  // Handle month filter change
  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterMonth(e.target.value);
  };

  // Handle search term change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value.toUpperCase());
  };

  // Filter leave requests based on month and search term
  const filterRequests = (requests: LeaveRequest[]) => {
    let filtered = requests;

    // Filter by month using dayjs
    if (filterMonth) {
      filtered = filtered.filter((request) => {
        if (request.from) {
          const startMonth = dayjs(request.from).format("MM"); // Extract month using dayjs
          return startMonth === filterMonth;
        }
        return false;
      });
    }

    // Filter by search term (name or ID)
    if (searchTerm) {
      filtered = filtered.filter(
        (request) =>
          (request.employeeName?.toUpperCase().includes(searchTerm) || false) ||
          (request.employeeId?.toUpperCase().includes(searchTerm) || false)
      );
    }

    return filtered;
  };

  const filteredRequests = filterRequests(leaveRequests);

  return (
    <div className="bg-gray-100 min-h-screen p-8">
      <h2 className="text-2xl font-bold mb-6">Leave Requests</h2>

      {/* Filters */}
      <div className="flex flex-wrap items-center mb-4 gap-4">
        {/* Month Filter */}
        <div>
          <label htmlFor="month-filter" className="font-medium mr-4">
            Filter by Month:
          </label>
          <select
            id="month-filter"
            value={filterMonth}
            onChange={handleMonthChange}
            className="py-1 px-3 border border-gray-300 rounded"
          >
            <option value="">All</option>
            <option value="01">January</option>
            <option value="02">February</option>
            <option value="03">March</option>
            <option value="04">April</option>
            <option value="05">May</option>
            <option value="06">June</option>
            <option value="07">July</option>
            <option value="08">August</option>
            <option value="09">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
            <option value="12">December</option>
          </select>
        </div>

        {/* Search Filter */}
        <div>
          <label htmlFor="search-filter" className="font-medium mr-4">
            Search by Name/ID:
          </label>
          <input
            id="search-filter"
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Enter name or ID"
            className="py-1 px-3 border border-gray-300 rounded"
          />
        </div>
      </div>

      {/* Leave Requests Table */}
      <table className="table-auto w-full bg-white shadow-md rounded-lg overflow-hidden">
        <thead className="bg-gray-200 text-gray-700">
          <tr>
            <th className="px-4 py-2 border">S.No</th>
            <th className="px-4 py-2 border">Employee ID</th>
            {/* <th className="px-4 py-2 border">Employee Name</th> */}
            <th className="px-4 py-2 border">Leave Type</th>
            <th className="px-4 py-2 border">From</th>
            <th className="px-4 py-2 border">To</th>
            <th className="px-4 py-2 border">Days</th>
            <th className="px-4 py-2 border">Reason</th>
            <th className="px-4 py-2 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredRequests.map((request, index) => (
            <tr key={request._id} className="text-gray-700">
              <td className="px-4 py-2 border">{index + 1}</td>
              <td className="px-4 py-2 border">{request.employeeId}</td>
              {/* <td className="px-4 py-2 border">{request.employeeName}</td> */}
              <td className="px-4 py-2 border">{request.leaveType}</td>
              <td className="px-4 py-2 border">
                {dayjs(request.from).format("YYYY-MM-DD")}
              </td>
              <td className="px-4 py-2 border">
                {dayjs(request.to).format("YYYY-MM-DD")}
              </td>
              <td className="px-4 py-2 border">{Number(request.days)}</td>
              <td className="px-4 py-2 border">{request.reason}</td>
              <td
                className={`px-4 py-2 border font-medium ${
                  request.status === "Approved"
                    ? "text-green-600"
                    : request.status === "Rejected"
                    ? "text-red-600"
                    : "text-yellow-600"
                }`}
              >
                <Select
                  value={request.status}
                  onChange={(value) => handleStatusChange(request._id, value)}
                  style={{ width: "100%" }}
                  disabled={request.status === "Approved"} // Disable dropdown if already approved
                >
                  <Select.Option value="Approved">Approved</Select.Option>
                  <Select.Option value="Rejected">Rejected</Select.Option>
                  <Select.Option value="Pending">Pending</Select.Option>
                </Select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RequestLeave;
