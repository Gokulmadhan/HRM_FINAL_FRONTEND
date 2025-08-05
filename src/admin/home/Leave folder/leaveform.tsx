import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  Card,
  message,
  Table,
  Popconfirm,
  Spin,
} from "antd";
import dayjs from "dayjs";
import LeaveCalendar from "./LeaveCalendar";
import LeaveBalances from "./LeaveBalances";
import LeaveOverviewChart from "./LeaveOverviewChart";
import { useSelector } from "react-redux";

const { RangePicker } = DatePicker;

const LeaveForm: React.FC = () => {
  const [form] = Form.useForm();
  const [dataSource, setDataSource] = useState<any[]>([]);
  const {user} = useSelector((state: any) => state.userAuth.currentUser);
  const [leaveBalances, setLeaveBalances] = useState<any[]>([
    { type: "Earned Leave", count: 24, color: "#52c41a" },
    { type: "Casual Leave", count: 24, color: "#1890ff" },
    { type: "Sick Leave", count: 24, color: "#faad14" },
    { type: "Paid Leave", count: 24, color: "#f5222d" },
  ]);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const API_BASE_URL = "http://localhost:5000/leaveRequest";
console.log(user.employee_id,"cur")
  // useEffect(() => {
  //  if(user)fetchLeaveById(user.employee_id)
  // }, [user]);
  useEffect(() => {
    if (user) {
      form.setFieldsValue({ employeeId: user.employee_id }); // Pre-fill Employee ID
      fetchLeaveById(user.employee_id);
    }
  }, [user, form]);
  
  // const fetchLeaveById=(id:string)=>{
  //   // employee/:id
  //   setLoading(true);
  //   axios
  //     .get(`${API_BASE_URL}/get-leaves/employee/${id}`)
  //     .then((response) => {
  //       setDataSource(response.data);
  //       updateLeaveBalances(response.data);
  //     })
  //     .catch((error) => {
  //       console.error("Error fetching leaves:", error);
  //       message.error("Failed to load leave data");
  //     })
  //     .finally(() => setLoading(false));
  
  // }
  const fetchLeaveById = (id: string) => {
  setLoading(true);
  axios
    .get(`${API_BASE_URL}/get-leavess/employee/${id}`)
    .then((response) => {
      if (response.data) {
        setDataSource(response.data);
        updateLeaveBalances(response.data);
      } else {
        message.info("No leave data found.");
      }
    })
    .catch((error) => {
      console.error("Error fetching leaves:", error.response?.data || error.message);
      message.error("Failed to load hello leave data");
    })
    .finally(() => setLoading(false));
};


  const fetchLeaves = () => {
    setLoading(true);
    axios
      .get(`${API_BASE_URL}/get-leaves`)
      .then((response) => {
        setDataSource(response.data);
        updateLeaveBalances(response.data);
      })
      .catch((error) => {
        console.error("Error fetching leaves:", error);
        message.error("Failed to load leave data");
      })
      .finally(() => setLoading(false));
  };

  // const updateLeaveBalances = (leaves: any[]) => {
  //   const updatedBalances = leaveBalances.map((balance) => {
  //     const usedDays = leaves
  //       .filter((leave: any) => leave.leaveType === balance.type)
  //       .reduce((acc: number, leave: any) => acc + leave.days, 0);
  //     return {
  //       ...balance,
  //       count: balance.count - usedDays,
  //     };
  //   });
  //   setLeaveBalances(updatedBalances);
  // };

  const updateLeaveBalances = (leaves: any[]) => {
    const updatedBalances = leaveBalances.map((balance) => {
      // Only consider APPROVED leaves
      const usedDays = leaves
        .filter((leave: any) => leave.leaveType === balance.type && leave.status === "Approved")
        .reduce((acc: number, leave: any) => acc + leave.days, 0);
  
      return {
        ...balance,
        count: 24 - usedDays, // Assuming 24 is the total allocated leave
      };
    });
    setLeaveBalances(updatedBalances);
  };
  

  // const handleSubmit = (values: any) => {
  //   const [startDate, endDate] = values.dateRange;
  //   const days = endDate.diff(startDate, "day") + 1;
  //   const leaveData = {
  //     ...values,
  //     from: startDate.format("YYYY-MM-DD"),
  //     to: endDate.format("YYYY-MM-DD"),
  //     days,
  //     remainingDays: 30 - days,
  //     status: "Pending",
  //   };

  //   setLoading(true);
  //   if (editingKey) {
  //     axios
  //       .put(`${API_BASE_URL}/update-leaves/${editingKey}`, leaveData)
  //       .then(() => {
  //         const updatedData = dataSource.map((item) =>
  //           item._id === editingKey ? { ...leaveData, _id: editingKey } : item
  //         );
  //         setDataSource(updatedData);
  //         setEditingKey(null);
  //         updateLeaveBalances(updatedData);
  //         message.success("Leave updated successfully!");
  //       })
  //       .catch((error) => {
  //         console.error("Error updating leave:", error);
  //         message.error("Failed to update leave");
  //       })
  //       .finally(() => setLoading(false));
  //   } else {
  //     axios
  //       .post(`${API_BASE_URL}/create-leaves`, leaveData)
  //       .then((response) => {
  //         const newLeave = { ...leaveData, _id: response.data._id };
  //         setDataSource([...dataSource, newLeave]);
  //         updateLeaveBalances([...dataSource, newLeave]);
  //         message.success("Leave applied successfully!");
  //       })
  //       .catch((error) => {
  //         console.error("Error applying leave:", error);
  //         message.error("Failed to apply leave");
  //       })
  //       .finally(() => setLoading(false));
  //   }
  //   form.resetFields();
  // };



  const handleSubmit = (values: any) => {
    const [startDate, endDate] = values.dateRange;
    const days = endDate.diff(startDate, "day") + 1;
    const leaveData = {
      ...values,
      from: startDate.format("YYYY-MM-DD"),
      to: endDate.format("YYYY-MM-DD"),
      days,
      remainingDays: 30 - days,
      status: editingKey ? "Pending" : "Pending", // Default to Pending, change later if needed
    };
  
    setLoading(true);
    if (editingKey) {
      axios
        .put(`${API_BASE_URL}/update-leaves/${editingKey}`, leaveData)
        .then(() => {
          const updatedData = dataSource.map((item) =>
            item._id === editingKey ? { ...leaveData, _id: editingKey } : item
          );
          setDataSource(updatedData);
          updateLeaveBalances(updatedData); // Recalculate balances
          setEditingKey(null);
          message.success("Leave updated successfully!");
        })
        .catch((error) => {
          console.error("Error updating leave:", error);
          message.error("Failed to update leave");
        })
        .finally(() => setLoading(false));
    } else {
      axios
        .post(`${API_BASE_URL}/create-leaves`, leaveData)
        .then((response) => {
          const newLeave = { ...leaveData, _id: response.data._id };
          setDataSource([...dataSource, newLeave]);
          updateLeaveBalances([...dataSource, newLeave]);
          message.success("Leave applied successfully!");
        })
        .catch((error) => {
          console.error("Error applying leave:", error);
          message.error("Failed to apply leave");
        })
        .finally(() => setLoading(false));
    }
    form.resetFields();
  };
  
  const handleEdit = (record: any) => {
    if (record.status === "Approved") {
      message.warning("Approved leaves cannot be edited.");
      return;
    }
    form.setFieldsValue({
      ...record,
      dateRange: [dayjs(record.from), dayjs(record.to)],
    });
    setEditingKey(record._id);
  };

  const handleDelete = (id: string) => {
    const record = dataSource.find((item) => item._id === id);
    if (record?.status === "Approved") {
      message.error("Cannot delete leave request with 'Approved' status");
      return;
    }

    setLoading(true);
    axios
      .delete(`${API_BASE_URL}/leaves/${id}`)
      .then(() => {
        const filteredData = dataSource.filter((item) => item._id !== id);
        setDataSource(filteredData);
        updateLeaveBalances(filteredData);
        message.success("Leave deleted successfully!");
      })
      .catch((error) => {
        console.error("Error deleting leave:", error);
        message.error("Failed to delete leave");
      })
      .finally(() => setLoading(false));
  };

  const columns = [
    { title: "Employee ID", dataIndex: "employeeId", key: "employeeId" },
    { title: "Leave Type", dataIndex: "leaveType", key: "leaveType" },
    { title: "From", dataIndex: "from", key: "from" },
    { title: "To", dataIndex: "to", key: "to" },
    { title: "Days", dataIndex: "days", key: "days" },
    { title: "Reason", dataIndex: "reason", key: "reason" },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <span
          className={`font-medium ${
            status === "Approved"
              ? "text-green-600"
              : status === "Rejected"
              ? "text-red-600"
              : "text-yellow-600"
          }`}
        >
          {status}
        </span>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: any) => (
        <>
          <Button
            type="link"
            onClick={() => handleEdit(record)}
            disabled={record.status === "Approved"} // Disable Edit if Approved
          >
            Edit
          </Button>
          <Popconfirm
            title="Sure to delete?"
            onConfirm={() => handleDelete(record._id)}
            disabled={record.status === "Approved"} // Disable Delete if Approved
          >
            <Button type="link" danger disabled={record.status === "Approved"}>
              Delete
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <Spin spinning={loading}>
      <div style={{ display: "flex", flexWrap: "wrap", padding: "12px" }}>
        {/* Apply Leave Form */}
        <div style={{ flex: "45%", maxWidth: "38%", marginLeft: "5px", height: "60%" }}>
          <Card title="Apply Leave" bordered>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
              <Form.Item
                name="employeeId"
                label="Employee ID"
                rules={[{ required: true, message: "Please enter your employee ID!" }]}
              >
                <Input placeholder="Employee ID" disabled />
              </Form.Item>

              <Form.Item
                name="dateRange"
                label="Date Range"
                rules={[{ required: true, message: "Please select a date range!" }]}
              >
                <RangePicker format="YYYY-MM-DD" />
              </Form.Item>

              <Form.Item
                name="leaveType"
                label="Leave Type"
                rules={[{ required: true, message: "Please select a leave type!" }]}
              >
                <Select placeholder="Select Leave Type">
                  <Select.Option value="Sick Leave">Sick Leave</Select.Option>
                  <Select.Option value="Casual Leave">Casual Leave</Select.Option>
                  <Select.Option value="Paid Leave">Paid Leave</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="reason"
                label="Reason"
                rules={[{ required: true, message: "Please provide a reason!" }]}
              >
                <Input.TextArea rows={4} placeholder="Reason for leave" />
              </Form.Item>

              <Button type="primary" htmlType="submit" block>
                {editingKey ? "Update" : "Submit"}
              </Button>
            </Form>
          </Card>
        </div>

        {/* Leave Calendar & Overview */}
        <div style={{ flex: "1 1 50%", maxWidth: "60%", marginLeft: "15px" }}>
          <Card bordered>
            <LeaveBalances leaveBalances={leaveBalances} />
            <div className="flex gap-20">
              <LeaveCalendar />
              <LeaveOverviewChart leaveBalances={leaveBalances} />
            </div>
          </Card>
        </div>

        {/* Leave Data Table */}
        <div style={{ width: "100%", padding: "6px", marginTop: "10px" }}>
          <Table dataSource={dataSource} columns={columns} rowKey="_id" />
        </div>
      </div>
    </Spin>
  );
};

export default LeaveForm;
