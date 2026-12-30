import { createFileRoute } from "@tanstack/react-router";
import Navbar from "./components/Navbar.jsx";
import Home from "./components/landing/Landing.jsx";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login.jsx";
import Signup from "./components/Signup.jsx";
import VerifyAccount from "./components/UserHomePage/verifyAccount.jsx";
import UserDashboard from "./components/UserHomePage/UserDashBoard/Dashboard.jsx";
import GovernmentDashboard from "./components/govtDashboard/governmentDashboard.jsx";
import ReportIssue from "./components/UserHomePage/ReportIssue.jsx";
import ReportSection from "./components/UserHomePage/MyReports.jsx";
import CreateReport from "./components/UserHomePage/MyReports.jsx";

function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole) {
    try {
      const rawUser = localStorage.getItem("user");
      const parsedUser = rawUser ? JSON.parse(rawUser) : null;
      if (parsedUser?.role && parsedUser.role !== allowedRole) {
        return (
          <Navigate
            to={parsedUser.role === "government" ? "/government-page" : "/user-home-page"}
            replace
          />
        );
      }
    } catch {
      // Ignore malformed localStorage user JSON and let /me validate the session
    }
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify-email" element={<VerifyAccount />} />
      <Route
        path="/user-home-page"
        element={
          <ProtectedRoute allowedRole="citizen">
            <UserDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/government-page"
        element={
          <ProtectedRoute allowedRole="government">
            <GovernmentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/report-issue"
        element={
          <ProtectedRoute allowedRole="citizen">
            <ReportIssue />
          </ProtectedRoute>
        }
      />
      <Route
        path="/check-reports"
        element={
          <ProtectedRoute allowedRole="citizen">
            <ReportSection />
          </ProtectedRoute>
        }
      />
      <Route
        path="/create-report"
        element={
          <ProtectedRoute allowedRole="citizen">
            <CreateReport />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
