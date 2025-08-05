import React from 'react';
import { Button, Form, Input, DatePicker, Space } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';  // Import axios
import { message } from 'antd';

// Update the prop interface to include 'saveData'
interface ExperiencesDetailsProps {
  setActiveTab: (key: string) => void;
  saveData: (values: any) => void;  // Add the saveData prop
}

interface Experience {
  companyName: string;
  jobDescription: string;
  startDate: string;
  eventDate: string;
}

interface ExperiencesDetailsFormValues {
  experiences: Experience[];
}

const ExperiencesDetails: React.FC<ExperiencesDetailsProps> = ({ setActiveTab, saveData }) => {
  const [form] = Form.useForm<ExperiencesDetailsFormValues>();

  const handleNext = async () => {
    try {
      const values = await form.validateFields();
      saveData(values); // Save data before moving to the next tab
      setActiveTab('4');
    } catch (error) {
      message.error('Please fill all required fields correctly.');
    }
  };

  return (
    <Form
      form={form}
      onFinish={handleNext}
      layout="vertical"
      style={{ maxWidth: '100%' }}
      className="p-6 bg-white shadow-2xl"
    >
      <h2 className="text-xl font-bold mb-4">Experiences Details</h2>

      {/* Dynamic Form List for Experiences */}
      <Form.List name="experiences">
        {(fields, { add, remove }) => (
          <>
            {fields.map(({ key, name, ...restField }) => (
              <Space
                key={key}
                style={{
                  display: 'flex',
                  marginBottom: 8,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
                align="baseline"
              >
                <Form.Item
                  {...restField}
                  name={[name, 'companyName']}
                  label={<span className="font-medium text-[16px]">Company Name</span>}
                  rules={[{ required: true, message: 'Please input company name!' }]}
                >
                  <Input placeholder="Company Name" style={{ width: '200px' }} />
                </Form.Item>

                <Form.Item
                  {...restField}
                  name={[name, 'jobDescription']}
                  label={<span className="font-medium text-[16px]">Job Description</span>}
                  rules={[{ required: true, message: 'Please input job description!' }]}
                >
                  <Input placeholder="Job Description" style={{ width: '200px' }} />
                </Form.Item>

                <Form.Item
                  {...restField}
                  name={[name, 'startDate']}
                  label={<span className="font-medium text-[16px]">Start Date</span>}
                  rules={[{ required: true, message: 'Please select start date!' }]}
                >
                  <DatePicker style={{ width: '150px' }} />
                </Form.Item>

                <Form.Item
                  {...restField}
                  name={[name, 'eventDate']}
                  label={<span className="font-medium text-[16px]">Event Date</span>}
                  rules={[{ required: true, message: 'Please select event date!' }]}
                >
                  <DatePicker style={{ width: '150px' }} />
                </Form.Item>

                <MinusCircleOutlined
                  onClick={() => remove(name)}
                  style={{ color: 'red', fontSize: '18px', cursor: 'pointer' }}
                />
              </Space>
            ))}

            <Form.Item>
              <Button
                type="dashed"
                onClick={() => add()}
                block
                icon={<PlusOutlined />}
                className="mt-4"
              >
                Add Experience
              </Button>
            </Form.Item>
          </>
        )}
      </Form.List>

      {/* Previous and Next Buttons */}
      <div className="flex justify-between mt-6">
        <Button 
          type="default" 
          onClick={() => setActiveTab('2')} // Switch to Educational Details tab
          style={{ width: '150px' }}
        >
          Previous
        </Button>
      </div>
      <Form.Item className="col-span-2 flex justify-end">
        <Button type="primary" onClick={handleNext}>
          Next
        </Button>
      </Form.Item>
    </Form>
  );
};

export default ExperiencesDetails;
