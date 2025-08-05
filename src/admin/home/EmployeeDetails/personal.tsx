import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Button, DatePicker, Form, Input, Select, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import type { UploadFile } from "antd/es/upload/interface";

interface PersonalDetailsFormValues {
  employee_id: string;
  name: string;
  email: string;
  mobile: number;
  dateOfBirth: string;
  gender: "male" | "female";
  dateOfJoining: string;
  bloodGroup?: string;
  fatherName: string;
  aadharNumber: number;
  panNumber: string;
  image: string | null; // Store only URL
  alternateNumber?: number;
  contactPersonName: string;
  contactPersonRelationship: string;
}

interface PersonalFormProps {
  setActiveTab: (key: string) => void;
  saveData: (values: PersonalDetailsFormValues) => void;
}

const PersonalForm: React.FC<PersonalFormProps> = ({ setActiveTab, saveData }) => {
  const [form] = Form.useForm<PersonalDetailsFormValues>();
  const { user } = useSelector((state: any) => state.userAuth.currentUser);
  const [fileList, setFileList] = useState<UploadFile[]>([]); // Store uploaded file list

  useEffect(() => {
    if (user) {
      form.setFieldsValue({ employee_id: user.employee_id });
      console.log("Employee ID set in form:", user.employee_id);
    }
  }, [user, form]);

  // Handle file changes
  const handleFileChange = ({ fileList }: { fileList: UploadFile[] }) => {
    setFileList(fileList);
  };

  // Extract only the image URL before saving
  const handleNext = async () => {
    try {
      const values = await form.validateFields();

      if (!fileList.length) {
        message.error("Please upload an image");
        return;
      }

      const imageUrl = fileList[0]?.url || (fileList[0]?.originFileObj ? URL.createObjectURL(fileList[0].originFileObj) : "");

      const formattedData: PersonalDetailsFormValues = {
        ...values,
        dateOfBirth: values.dateOfBirth ? new Date(values.dateOfBirth).toISOString() : "",
        dateOfJoining: values.dateOfJoining ? new Date(values.dateOfJoining).toISOString() : "",
        image: imageUrl, // Store only the image URL
      };

      console.log("Formatted Personal Data:", formattedData);
      saveData(formattedData);
      setActiveTab("2");
    } catch (error) {
      message.error("Please fill all required fields correctly.");
    }
  };

  return (
    <Form
      form={form}
      onFinish={handleNext}
      layout="vertical"
      style={{ maxWidth: "100%" }}
      className="p-6 grid grid-cols-2 gap-4 bg-white shadow-2xl"
    >
      <Form.Item label="Employee ID" name="employee_id">
        <Input placeholder="Enter Employee ID" />
      </Form.Item>

      <Form.Item label="Employee Name" name="name" rules={[{ required: true }]}>
        <Input placeholder="Enter full name" />
      </Form.Item>

      <Form.Item label="Email" name="email" rules={[{ required: true, type: "email" }]}>
        <Input placeholder="Enter email address" />
      </Form.Item>

      <Form.Item label="Mobile" name="mobile" rules={[{ required: true, pattern: /^[0-9]{10}$/, message: "Must be 10 digits!" }]}>
        <Input placeholder="Enter mobile number" />
      </Form.Item>

      <Form.Item label="Date of Birth" name="dateOfBirth" rules={[{ required: true }]}>
        <DatePicker placeholder="Select date of birth" style={{ width: "100%" }} />
      </Form.Item>

      <Form.Item label="Gender" name="gender" rules={[{ required: true }]}>
        <Select placeholder="Select gender" options={[{ value: "male", label: "Male" }, { value: "female", label: "Female" }]} />
      </Form.Item>

      <Form.Item label="Date of Joining" name="dateOfJoining" rules={[{ required: true }]}>
        <DatePicker placeholder="Select joining date" style={{ width: "100%" }} />
      </Form.Item>

      <Form.Item label="Blood Group" name="bloodGroup">
        <Select
          placeholder="Select blood group"
          options={[
            { value: "A+", label: "A+" },
            { value: "A-", label: "A-" },
            { value: "B+", label: "B+" },
            { value: "B-", label: "B-" },
            { value: "O+", label: "O+" },
            { value: "O-", label: "O-" },
            { value: "AB+", label: "AB+" },
            { value: "AB-", label: "AB-" },
          ]}
        />
      </Form.Item>

      <Form.Item label="Father's Name" name="fatherName" rules={[{ required: true }]}>
        <Input placeholder="Enter father's full name" />
      </Form.Item>

      <Form.Item label="Aadhar Number" name="aadharNumber" rules={[{ required: true, pattern: /^[0-9]{12}$/, message: "Must be 12 digits!" }]}>
        <Input placeholder="Enter Aadhar number" />
      </Form.Item>

      <Form.Item label="Pan Number" name="panNumber" rules={[{ required: true }]}>
        <Input placeholder="Enter Pan number" />
      </Form.Item>

      <Form.Item label="Alternate Number" name="alternateNumber" rules={[{ required: true, pattern: /^[0-9]{10}$/, message: "Must be 10 digits!" }]}>
        <Input placeholder="Enter alternate number" />
      </Form.Item>

      <Form.Item label="Contact Person Name" name="contactPersonName" rules={[{ required: true }]}>
        <Input placeholder="Enter contact person's name" />
      </Form.Item>

      <Form.Item label="Contact Person Relationship" name="contactPersonRelationship" rules={[{ required: true }]}>
        <Input placeholder="Enter relationship with contact person" />
      </Form.Item>

      <Form.Item label="Upload Image" name="image" rules={[{ required: true, message: "Please upload an image" }]}>
        <Upload
          name="image"
          listType="picture-card"
          fileList={fileList}
          beforeUpload={() => false} // Prevent auto-upload
          onChange={handleFileChange}
          onPreview={(file) => {
            const fileUrl = file.url || (file.originFileObj ? URL.createObjectURL(file.originFileObj) : "");
            window.open(fileUrl, "_blank"); // Open image on click
          }}
        >
          {fileList.length >= 1 ? null : <UploadOutlined />}
        </Upload>
      </Form.Item>

      <Form.Item className="col-span-2 flex justify-end">
        <Button type="primary" onClick={handleNext}>
          Next
        </Button>
      </Form.Item>
    </Form>
  );
};

export default PersonalForm;
