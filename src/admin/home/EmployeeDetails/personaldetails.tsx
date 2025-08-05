import React, { useState, useEffect } from "react";
import { Tabs, message } from "antd";
import type { TabsProps } from "antd";
import axios from "axios";
import PersonalForm from "./personal";
import EducationalDetails from "./educationaldetails";
import ExperiencesDetails from "./experiences";
import Address from "./address";
import BankDetails from "./bank";
import Document from "./document";

const PersonalDetails: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("1");
  const [Data, setFormData] = useState<Record<string, any>>({});

  // Load from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("employeeFormData");
    if (savedData) {
      setFormData(JSON.parse(savedData));
    }
  }, []);

  // ✅ FIXED: Update and use correct data
  const updateFormData = async (tabKey: string, values: Record<string, any>) => {
    const newData = { ...Data, [tabKey]: values };
    setFormData(newData);
    localStorage.setItem("employeeFormData", JSON.stringify(newData));
    console.log("Updated Form Data:", newData);

    if (tabKey === "bankDetails") {
      const confirmSubmit = window.confirm("Are you sure you want to submit?");
      if (!confirmSubmit) return;

      const { documentDetails } = newData;
      const formData = new FormData();

      // Append files
      Object.entries(documentDetails || {}).forEach(([key, files]: any) => {
        if (Array.isArray(files) && files.length > 0) {
          files.forEach((file: any) => {
            formData.append(key, file.originFileObj);
          });
        }
      });

      // ✅ Append correct JSON Data
      formData.append("jsonData", JSON.stringify(newData));

      await saveToBackend(formData);

      localStorage.removeItem("employeeFormData");
      setFormData({});
      setActiveTab("1");
      message.success("Form submitted successfully!");
    }
  };

  const validateAndNavigate = async (
    currentTab: string,
    nextTab: string,
    validate: () => Promise<void>
  ) => {
    try {
      await validate();
      console.log(`Navigating from ${currentTab} to ${nextTab}`);
      setActiveTab(nextTab);
    } catch {
      message.error("Please correct errors before proceeding.");
    }
  };

  const saveToBackend = async (data: FormData) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/save",
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      console.log("Upload Success:", response.data);
    } catch (error) {
      console.error("Upload Failed:", error);
      message.error("Failed to upload data.");
    }
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Personal Details",
      children: (
        <PersonalForm
          saveData={(values) => updateFormData("personalDetails", values)}
          setActiveTab={(key) =>
            validateAndNavigate("1", key, () => Promise.resolve())
          }
        />
      ),
    },
    {
      key: "2",
      label: "Educational Details",
      children: (
        <EducationalDetails
          saveData={(values) => updateFormData("educationalDetails", values)}
          setActiveTab={(key) =>
            validateAndNavigate("2", key, () => Promise.resolve())
          }
        />
      ),
    },
    {
      key: "3",
      label: "Experiences Details",
      children: (
        <ExperiencesDetails
          saveData={(values) => updateFormData("experienceDetails", values)}
          setActiveTab={(key) =>
            validateAndNavigate("3", key, () => Promise.resolve())
          }
        />
      ),
    },
    {
      key: "4",
      label: "Document Details",
      children: (
        <Document
          saveData={(values) => updateFormData("documentDetails", values)}
          setActiveTab={(key) =>
            validateAndNavigate("4", key, () => Promise.resolve())
          }
        />
      ),
    },
    {
      key: "5",
      label: "Address Details",
      children: (
        <Address
          saveData={(values) => updateFormData("addressDetails", values)}
          setActiveTab={(key) =>
            validateAndNavigate("5", key, () => Promise.resolve())
          }
        />
      ),
    },
    {
      key: "6",
      label: "Bank Details",
      children: (
        <BankDetails
          saveData={(values) => updateFormData("bankDetails", values)}
          setActiveTab={(key) =>
            validateAndNavigate("6", key, () => Promise.resolve())
          }
        />
      ),
    },
  ];

  return (
    <div className="px-10">
      <div className="custom-tabs bg-white p-4">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">Employee Details</h1>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} />

        <button
          onClick={() => {
            localStorage.removeItem("employeeFormData");
            setFormData({});
            message.success("Form data cleared.");
          }}
          className="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg"
        >
          Clear Form
        </button>

        <div className="mt-10 bg-gray-100 p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-bold mb-4">Form Data Summary</h2>
          {Object.entries(Data).length === 0 ? (
            <p className="text-gray-600">No data submitted yet.</p>
          ) : (
            Object.entries(Data).map(([key, values]) => (
              <div key={key} className="p-4 border-b border-gray-300">
                <h3 className="text-lg font-semibold mb-2">
                  {key.replace(/([A-Z])/g, " $1")}
                </h3>
                <ul className="list-disc pl-4">
                  {Object.entries(values).map(([field, value]) => (
                    <li key={field} className="text-gray-700">
                      <strong>{field}:</strong> {JSON.stringify(value)}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};


export default PersonalDetails;
