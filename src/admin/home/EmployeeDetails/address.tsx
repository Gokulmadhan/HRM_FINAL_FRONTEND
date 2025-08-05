import React from 'react';
import { Button, Form, Input, InputNumber, message } from 'antd';

interface AddressProps {
  setActiveTab: (key: string) => void; // Prop to update active tab
  saveData: (values: any) => void; // Function to save form data
}

const Address: React.FC<AddressProps> = ({ setActiveTab, saveData }) => {
  const [form] = Form.useForm();

  // Function to handle "Next" button click
  const handleNext = async () => {
    try {
      const values = await form.validateFields(); // Validate form fields
      console.log('Address Details:', values);

      // Prepare data
      const addressData = {
        permanentAddress: values.permanentAddress,
        presentAddress: values.presentAddress,
        city: values.city,
        state: values.state,
        country: values.country,
        zipCode: values.zipCode,
      };

      saveData(addressData); // Save data
      setActiveTab('6'); // Move to the next tab (Bank Details)
    } catch (error) {
      console.error('Validation failed:', error);
      message.error('Please fill all required fields correctly.');
    }
  };

  return (
    <Form
      form={form}
      style={{ maxWidth: '100%' }}
      layout="vertical"
      className="px-12 mx my-4 grid grid-cols-2 bg-white shadow-2xl"
    >
      <h2 className="text-xl font-bold mb-6 col-span-2 space-x-4">Address Details</h2>

      {/* Permanent Address */}
      <Form.Item
        label={<span className="font-medium text-[16px]">Permanent Address</span>}
        name="permanentAddress"
      >
        <Input.TextArea rows={3} placeholder="Enter Permanent Address" style={{ width: '90%' }} />
      </Form.Item>

      {/* Present Address */}
      <Form.Item
        label={<span className="font-medium text-[16px]">Present Address</span>}
        name="presentAddress"
        rules={[{ required: true, message: 'Please enter your Present Address' }]}
      >
        <Input.TextArea rows={3} placeholder="Enter Present Address" style={{ width: '90%' }} />
      </Form.Item>

      {/* City */}
      <Form.Item
        label={<span className="font-medium text-[16px]">City</span>}
        name="city"
        rules={[{ required: true, message: 'Please enter your City' }]}
      >
        <Input placeholder="Enter City" style={{ paddingBottom: '18px', width: '90%' }} />
      </Form.Item>

      {/* State */}
      <Form.Item
        label={<span className="font-medium text-[16px]">State</span>}
        name="state"
        rules={[{ required: true, message: 'Please enter your State' }]}
      >
        <Input placeholder="Enter State" style={{ paddingBottom: '18px', width: '90%' }} />
      </Form.Item>

      {/* Country */}
      <Form.Item
        label={<span className="font-medium text-[16px]">Country</span>}
        name="country"
        rules={[{ required: true, message: 'Please enter your Country' }]}
      >
        <Input placeholder="Enter Country" style={{ paddingBottom: '18px', width: '90%' }} />
      </Form.Item>

      {/* Zip Code */}
      <Form.Item
        label={<span className="font-medium text-[16px]">Zip Code</span>}
        name="zipCode"
        rules={[
          { required: true, message: 'Please enter your Zip Code' },
          { pattern: /^[0-9]{5,6}$/, message: 'Please enter a valid Zip Code' },
        ]}
      >
        <InputNumber
          placeholder="Enter Zip Code"
          maxLength={10}
          type="number"
          controls={false}
          style={{ paddingBottom: '18px', width: '90%' }}
        />
      </Form.Item>

      <div className="col-span-2 flex justify-between mt-6 mb-5">
        {/* Previous Button */}
        <Button
          type="default"
          onClick={() => setActiveTab('4')} // Switch to Documents page (4th tab)
          style={{ width: '150px' }}
        >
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

export default Address;
