import React from "react";
import { Card } from "react-bootstrap";

export default function RegistrarDashboard() {
  return (
    <div className="container my-5">
      <Card className="p-4 shadow-sm text-center">
        <h2 className="mb-3 text-primary">Registrar Dashboard</h2>
        <p>Welcome, Registrar! This dashboard will show registrar-specific requests, notifications, and tools.</p>
        <p className="text-muted">Additional registrar features and actions can be added here.</p>
      </Card>
    </div>
  );
}
