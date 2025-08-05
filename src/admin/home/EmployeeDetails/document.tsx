import React, { useState } from 'react';
import { Button, Form, Upload, message, Row, Col, UploadFile } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import axios from 'axios';

interface DocumentProps {
  setActiveTab: (key: string) => void;
  saveData: (values: any) => void;
}

const Documents: React.FC<DocumentProps> = ({ setActiveTab, saveData }) => {
  const [form] = Form.useForm();

  const [fileLists, setFileLists] = useState<{
    [key: string]: UploadFile[];
  }>({
    aadharCard: [],
    panCard: [],
    ugDegreeOrMarksheet: [],
    pgDegreeCertificate: [],
    previousCompanyOfferLetter: [],
    previousCompanyReleavingLetter: [],
    experienceLetter: [],
    payslip: [],
  });

  const beforeUpload = (file: any) => {
    const isAllowedType = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type);
    if (!isAllowedType) {
      message.error('You can only upload PDF, DOC, DOCX, or TXT files!');
    }
    return isAllowedType;
    
  };

  const handlePreview = async (file: any) => {
    const fileUrl = file.url || URL.createObjectURL(file.originFileObj);
    window.open(fileUrl, '_blank');
  };

  // const handleChange = (field: string) => ({ fileList }: any) => {
  //   const isAllowedType = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type);
    
  //   if(isAllowedType){
  //     setFileLists((prev) => ({ ...prev, [field]: fileList }));
  //   }
  // };

  const handleChange = (field: string) => ({ fileList }: { fileList: UploadFile[] }) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
  
    // Filter only valid files
    const validFiles = fileList.filter(file => {
      const fileType = file.type || "";
      if (!allowedTypes.includes(fileType)) {
        message.error(`${file.name} is not a valid file type! Only PDF, DOC, and DOCX are allowed.`);
        return false; // Exclude invalid files
      }
      return true; // Keep valid files
    });
  
    setFileLists((prev) => ({ ...prev, [field]: validFiles }));
  };

  const uploadFields = [
    { name: 'aadharCard', label: 'Aadhar Card', maxCount: 2 },
    { name: 'panCard', label: 'PAN Card', maxCount: 2 },
    { name: 'ugDegreeOrMarksheet', label: 'UG Degree Certificate / Marksheet', maxCount: 2 },
    { name: 'pgDegreeCertificate', label: 'PG Degree Certificate / Marksheet', maxCount: 1 },
    { name: 'previousCompanyOfferLetter', label: 'Previous Company Offer Letter', maxCount: 1 },
    { name: 'previousCompanyReleavingLetter', label: 'Previous Company Releaving Letter', maxCount: 1 },
    { name: 'experienceLetter', label: 'Experience Letter', maxCount: 1 },
    { name: 'payslip', label: 'Payslip', maxCount: 1 },
  ];

  // const handleNext = async () => {
  //   try {
  //     await form.validateFields(); // Validate required fields

  //     // Check if required files are uploaded
  //     const requiredFields = ['aadharCard', 'panCard', 'ugDegreeOrMarksheet'];
  //     for (const field of requiredFields) {
  //       if (!fileLists[field] || fileLists[field].length === 0) {
  //         message.error(`Please upload your ${field.replace(/([A-Z])/g, ' $1')}`);
  //         return;
  //       }
  //     }

  //     // Proceed to the next tab if validation passes
  //     setActiveTab('5');
  //   } catch (error) {
  //     message.error('Please fill all required fields and upload necessary documents!');
  //   }
  // };
  const handleNext = async () => {
    try {
      await form.validateFields(); // Validate required fields
  
      // Ensure required files are uploaded
      const requiredFields = ['aadharCard', 'panCard', 'ugDegreeOrMarksheet'];
      for (const field of requiredFields) {
        if (!fileLists[field] || fileLists[field].length === 0) {
          message.error(`Please upload your ${field.replace(/([A-Z])/g, ' $1')}`);
          return;
        }
      }
  
      // Debugging logs
      console.log("File Lists Before Processing:", fileLists);
  
      // Convert fileLists into a format suitable for saving
      // const formData = form.getFieldsValue();
      // formData.documents = Object.keys(fileLists).reduce((acc, key) => {
      //   if (fileLists[key].length > 0) {
      //     acc[key] = fileLists[key].map(file => ({
      //       fileUrl: file.url || (file.originFileObj ? URL.createObjectURL(file.originFileObj) : ""),
      //       fileName: file.name
      //     }));
      //   }
      //   return acc;
      // }, {} as Record<string, any[]>);
  
  
  
      // Ensure formData has valid document details
      // if (Object.keys(fileLists.documents).length === 0) {
      //   message.error("Document details are required.");
      //   return;
      // }
  
      saveData(fileLists); // Save collected form data
      setActiveTab('5'); // Move to the next tab
    } catch (error) {
      message.error('Please fill all required fields and upload necessary documents!');
    }
  };
  

  return (
    <Form
      form={form}
      layout="vertical"
      style={{ maxWidth: '100%' }}
      className="px-12 mx my-4 bg-white shadow-2xl"
      onFinish={handleNext}
    >
      <h2 className="text-xl font-bold mb-6" style={{ fontSize: '18px' }}>
        Document Upload
      </h2>

      <Row gutter={[24, 16]}>
        {uploadFields.map(({ name, label, maxCount }) => (
          <Col span={12} key={name}>
            <Form.Item
              label={label}
              name={name}
              rules={
                ['pgDegreeCertificate', 'previousCompanyOfferLetter', 'previousCompanyReleavingLetter', 'experienceLetter', 'payslip'].includes(name)
                  ? undefined
                  : [{ required: true, message: `Please upload your ${label}!` }]
              }
            >
              <Upload
                beforeUpload={()=>{}}
                listType="text"
                maxCount={maxCount}
                onPreview={handlePreview}
                onChange={handleChange(name)}
                fileList={fileLists[name]}
                customRequest={() => {}} 
              >
                <Button icon={<UploadOutlined />} size="large" style={{ width: '100%' }}>
                  Upload {label}
                </Button>
              </Upload>
            </Form.Item>
          </Col>
        ))}
      </Row>

      <div className="col-span-2 flex justify-between mb-10">
        {/* Previous Button */}
        <Button type="default" onClick={() => setActiveTab('3')} style={{ width: '150px' }} className="mb-10">
          Previous
        </Button>

        {/* Next Button */}
        <Button type="primary" onClick={handleNext} style={{ width: '150px' }}>
          Next
        </Button>
      </div>
    </Form>
  );
};

export default Documents;
