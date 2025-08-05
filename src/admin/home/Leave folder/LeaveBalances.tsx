import React from "react";
import { Card, Row, Col } from "antd";

interface LeaveBalancesProps {
  leaveBalances: Array<{ type: string; count: number; color: string }>;
}

const LeaveBalances: React.FC<LeaveBalancesProps> = ({ leaveBalances }) => {
  return (
    <Row gutter={[15, 15]}>
      {leaveBalances.map((leave, index) => (
        <Col span={6} key={index}>
          <Card
            style={{
              textAlign: "center",
              border: `1px solid ${leave.color}`,
            }}
            title={leave.type}
            headStyle={{ color: leave.color }}
          >
            <h1 style={{ fontSize: "2rem", color: leave.color }}>
              {leave.count}
            </h1>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default LeaveBalances;
