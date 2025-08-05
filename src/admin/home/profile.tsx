import React, { useEffect, useState } from "react";
import { Tabs, Descriptions, Button, Table } from "antd";
import profile from "../../Assets/unnamed.png";
import axios from "axios";
import { environment } from "../../environments/environment";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";

const { TabPane } = Tabs;

const Profile: React.FC = () => {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const currentUser = useSelector((state: any) => state.userAuth.currentUser.user);
  const { id: routeEmployeeId } = useParams();

  const employeeIdToUse = routeEmployeeId || currentUser?.employee_id;
  const isAdminView = !!routeEmployeeId;

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        let endpoint = "";

        if (isAdminView) {
          endpoint = `${environment.apiPort}/employees/admin-view/${employeeIdToUse}`;
        } else {
          endpoint = `${environment.apiPort}/employees/get-employee-profile`;
        }

        const response = await axios.get(endpoint, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          params: !isAdminView
            ? { employee_id: employeeIdToUse }
            : undefined,
        });

        setUserData(response.data.data || response.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (employeeIdToUse) {
      fetchUserData();
    }
  }, [employeeIdToUse, isAdminView]);

  const handleFileAction = (fileUrl: string, action: "view" | "download") => {
    const fileName = fileUrl.split("/").pop();
    const encodedFileName = encodeURIComponent(fileName || "");
    const filePath = `${environment.apiPort}/uploads/${encodedFileName}`;

    if (action === "view") {
      window.open(filePath, "_blank");
    } else {
      axios
        .get(filePath, { responseType: "blob" })
        .then((response) => {
          const blob = new Blob([response.data]);
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName || "document";
          a.click();
        })
        .catch((err) => console.error("Download error:", err));
    }
  };

  if (loading) return <div className="text-center mt-20">Loading...</div>;

  const {
    personalDetails,
    educationalDetails,
    experienceDetails,
    documents,
    addressDetails,
    bankDetails,
  } = userData || {};

  return (
    <div className="flex">
      {/* Left profile panel */}
      <div className="w-1/5 bg-gray-200 p-4">
        <div className="bg-white m-6 p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 max-w-lg mx-auto">
          <div className="flex justify-center mb-6">
            <div className="h-30 w-30 rounded-full border-8 bg-gradient-to-r from-purple-500 via-pink-500 to-yellow-500 p-1">
              <img
                src={personalDetails?.image?.[0] || profile}
                alt="Profile"
                className="h-30 w-30 object-cover rounded-full"
              />
            </div>
          </div>
          <h1 className="text-3xl text-indigo-800 font-bold mb-6 text-center">
            Profile Information
          </h1>
          <div className="space-y-6 text-center">
            <div className="text-lg text-gray-700 font-medium">{personalDetails?.name}</div>
            <div className="text-lg text-gray-700 font-medium">{personalDetails?.role || currentUser?.role}</div>
            <div className="text-lg text-gray-700 font-medium">{personalDetails?.department || currentUser?.department}</div>
            <div className="text-lg text-gray-700 font-medium">{employeeIdToUse}</div>
            <div className="text-lg text-gray-700 font-medium">{personalDetails?.location || currentUser?.location}</div>
          </div>
        </div>
      </div>

      {/* Right details panel */}
      <div className="w-4/5 p-4 bg-white mt-10 rounded-xl">
        <Tabs className="custom-tabs" tabBarStyle={{ borderBottom: "none" }}>
          <TabPane tab="Personal Details" key="1">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Employee Name">{personalDetails?.name}</Descriptions.Item>
              <Descriptions.Item label="Email">{personalDetails?.email}</Descriptions.Item>
              <Descriptions.Item label="Mobile">{personalDetails?.mobile}</Descriptions.Item>
              <Descriptions.Item label="Date of Birth">{personalDetails?.dateOfBirth}</Descriptions.Item>
              <Descriptions.Item label="Gender">{personalDetails?.gender}</Descriptions.Item>
              <Descriptions.Item label="Date of Joining">{personalDetails?.dateOfJoining}</Descriptions.Item>
              <Descriptions.Item label="Blood Group">{personalDetails?.bloodGroup}</Descriptions.Item>
              <Descriptions.Item label="Father's Name">{personalDetails?.fatherName}</Descriptions.Item>
              <Descriptions.Item label="Alternate Number">{personalDetails?.alternateNumber}</Descriptions.Item>
              <Descriptions.Item label="Aadhar Number">{personalDetails?.aadharNumber}</Descriptions.Item>
              <Descriptions.Item label="Pan Number">{personalDetails?.panNumber}</Descriptions.Item>
              <Descriptions.Item label="Emergency Contact Name">{personalDetails?.contactPersonName}</Descriptions.Item>
              <Descriptions.Item label="Emergency Relationship">{personalDetails?.contactPersonRelationship}</Descriptions.Item>
            </Descriptions>
          </TabPane>

          <TabPane tab="Educational Details" key="2">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="10th Marks">{educationalDetails?.tenthMarks}</Descriptions.Item>
              <Descriptions.Item label="12th Marks">{educationalDetails?.twelfthMarks}</Descriptions.Item>
              <Descriptions.Item label="UG Domain">{educationalDetails?.ugDomain}</Descriptions.Item>
              <Descriptions.Item label="UG Year">{educationalDetails?.ugPassedOutYear}</Descriptions.Item>
              <Descriptions.Item label="PG Domain">{educationalDetails?.pgDomain}</Descriptions.Item>
              <Descriptions.Item label="PG Year">{educationalDetails?.pgPassedOutYear}</Descriptions.Item>
            </Descriptions>
          </TabPane>

          <TabPane tab="Experience Details" key="3">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Company Name">{experienceDetails?.companyName}</Descriptions.Item>
              <Descriptions.Item label="Job Description">{experienceDetails?.jobDescription}</Descriptions.Item>
              <Descriptions.Item label="Start Date">{experienceDetails?.startDate}</Descriptions.Item>
              <Descriptions.Item label="End Date">{experienceDetails?.eventDate}</Descriptions.Item>
            </Descriptions>
          </TabPane>

          <TabPane tab="Document Details" key="4">
            <Descriptions bordered column={1}>
              {documents?.map((doc: any, index: number) => (
                <Descriptions.Item label={doc.fileName} key={index}>
                  <div className="flex space-x-4">
                    <Button onClick={() => handleFileAction(doc.fileUrl, "view")}>View</Button>
                    <Button onClick={() => handleFileAction(doc.fileUrl, "download")} type="primary">
                      Download
                    </Button>
                  </div>
                </Descriptions.Item>
              ))}
            </Descriptions>
          </TabPane>

          <TabPane tab="Address Details" key="5">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Permanent Address">{addressDetails?.permanentAddress}</Descriptions.Item>
              <Descriptions.Item label="Present Address">{addressDetails?.presentAddress}</Descriptions.Item>
              <Descriptions.Item label="City">{addressDetails?.city}</Descriptions.Item>
              <Descriptions.Item label="State">{addressDetails?.state}</Descriptions.Item>
              <Descriptions.Item label="Country">{addressDetails?.country}</Descriptions.Item>
              <Descriptions.Item label="Zip Code">{addressDetails?.zipCode}</Descriptions.Item>
            </Descriptions>
          </TabPane>

          <TabPane tab="Bank Details" key="6">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Account Name">{bankDetails?.accountName}</Descriptions.Item>
              <Descriptions.Item label="Account Number">{bankDetails?.accountNumber}</Descriptions.Item>
              <Descriptions.Item label="Bank Branch">{bankDetails?.bankBranch}</Descriptions.Item>
              <Descriptions.Item label="IFSC Code">{bankDetails?.IFScode}</Descriptions.Item>
            </Descriptions>
          </TabPane>

          <TabPane tab="Payslip" key="7">
            <Table
              dataSource={
                documents?.filter((doc: any) =>
                  (doc.fileName || doc.fileUrl)?.toLowerCase().includes("payslip")
                ) || []
              }
              columns={[
                {
                  title: "File Name",
                  key: "fileName",
                  render: (doc: any) => doc.fileName || doc.fileUrl.split("/").pop(),
                },
                {
                  title: "Action",
                  key: "action",
                  render: (doc: any) => (
                    <Button
                      className="w-1/4"
                      onClick={() => handleFileAction(doc.fileUrl, "view")}
                      type="primary"
                    >
                      View & Download
                    </Button>
                  ),
                },
              ]}
              rowKey={(record: any) => record.fileUrl}
            />
          </TabPane>
        </Tabs>
      </div>
    </div>
  );
};

export default Profile;
