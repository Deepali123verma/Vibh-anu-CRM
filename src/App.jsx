import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute/ProtectedRoute.jsx";
import LoginPage from "./pages/Login.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LeadList from "./pages/marketing/LeadList.jsx";
import LeadCreate from "./pages/marketing/LeadCreate.jsx";
import LeadDetail from "./pages/marketing/LeadDetail.jsx";
import LeadEdit from "./pages/marketing/LeadEdit.jsx";
import CommunicationLeads from "./pages/communication/CommunicationLeads.jsx";
import VigilanceLeads from "./pages/vigilance/VigilanceLeads.jsx";
import SupportLeads from "./pages/support/SupportLeads.jsx";
import SalesLeads from "./pages/sales/SalesLeads.jsx";

function AppRouter() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        Loading CRM...
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <Navigate to="/login" replace />
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketing/leads"
        element={
          <ProtectedRoute allowedDepartments={["admin", "marketing"]}>
            <DashboardLayout>
              <LeadList />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketing/leads/create"
        element={
          <ProtectedRoute allowedDepartments={["admin", "marketing"]}>
            <DashboardLayout>
              <LeadCreate />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketing/leads/:leadId"
        element={
          <ProtectedRoute allowedDepartments={["admin", "marketing"]}>
            <DashboardLayout>
              <LeadDetail />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketing/leads/:leadId/edit"
        element={
          <ProtectedRoute allowedDepartments={["admin", "marketing"]}>
            <DashboardLayout>
              <LeadEdit />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/communication"
        element={
          <ProtectedRoute allowedDepartments={["admin", "communication"]}>
            <DashboardLayout>
              <CommunicationLeads />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vigilance"
        element={
          <ProtectedRoute allowedDepartments={["admin", "vigilance"]}>
            <DashboardLayout>
              <VigilanceLeads />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/support"
        element={
          <ProtectedRoute allowedDepartments={["admin", "support"]}>
            <DashboardLayout>
              <SupportLeads />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/sales"
        element={
          <ProtectedRoute allowedDepartments={["admin", "sales"]}>
            <DashboardLayout>
              <SalesLeads />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </AuthProvider>
  );
}
