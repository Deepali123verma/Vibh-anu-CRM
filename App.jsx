import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./src/index.css";
import { AuthProvider, useAuth } from "./src/contexts/AuthContext";
import LoginPage from "./src/pages/Login";
import DashboardLayout from "./src/components/layout/DashboardLayout";
import Dashboard from "./src/pages/Dashboard";
import LeadCreate from "./src/pages/marketing/LeadCreate";
import LeadList from "./src/pages/marketing/LeadList";
import LeadDetail from "./src/pages/marketing/LeadDetail";
import LeadEdit from "./src/pages/marketing/LeadEdit";
import CommunicationLeads from "./src/pages/communication/CommunicationLeads";
import VigilanceLeads from "./src/pages/vigilance/VigilanceLeads";
import SupportLeads from "./src/pages/support/SupportLeads";
import SalesLeads from "./src/pages/sales/SalesLeads";

function PublicRoute({ element }: { element: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{element}</>;
}

function PrivateRoute({
  element,
  allowedDepartments,
}: {
  element: React.ReactNode;
  allowedDepartments?: string[];
}) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <DashboardLayout allowedDepartments={allowedDepartments}>
      {element}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <StrictMode>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicRoute element={<LoginPage />} />
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute element={<Dashboard />} />
              }
            />
            <Route
              path="/marketing/leads"
              element={
                <PrivateRoute element={<LeadList />} allowedDepartments={["marketing", "admin"]} />
              }
            />
            <Route
              path="/marketing/leads/create"
              element={
                <PrivateRoute element={<LeadCreate />} allowedDepartments={["marketing", "admin"]} />
              }
            />
            <Route
              path="/marketing/leads/:leadId"
              element={
                <PrivateRoute element={<LeadDetail />} allowedDepartments={["marketing", "admin"]} />
              }
            />
            <Route
              path="/marketing/leads/:leadId/edit"
              element={
                <PrivateRoute element={<LeadEdit />} allowedDepartments={["marketing", "admin"]} />
              }
            />
            <Route
              path="/communication"
              element={
                <PrivateRoute element={<CommunicationLeads />} allowedDepartments={["communication", "admin"]} />
              }
            />
            <Route
              path="/vigilance"
              element={
                <PrivateRoute element={<VigilanceLeads />} allowedDepartments={["vigilance", "admin"]} />
              }
            />
            <Route
              path="/support"
              element={
                <PrivateRoute element={<SupportLeads />} allowedDepartments={["support", "admin"]} />
              }
            />
            <Route
              path="/sales"
              element={
                <PrivateRoute element={<SalesLeads />} allowedDepartments={["sales", "admin"]} />
              }
            />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </StrictMode>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
