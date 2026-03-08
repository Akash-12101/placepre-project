import React from "react";
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PredictionPage from './pages/PredictionPage';
import SkillGapPage from './pages/SkillGapPage';
import AssessmentPage from './pages/AssessmentPage';
import RoadmapPage from './pages/RoadmapPage';
import './App.css';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
}

function Layout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function LoginGuard() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />;
}

function ProtectedDashboard() { return <ProtectedRoute><DashboardPage /></ProtectedRoute>; }
function ProtectedPrediction() { return <ProtectedRoute><PredictionPage /></ProtectedRoute>; }
function ProtectedSkillGap() { return <ProtectedRoute><SkillGapPage /></ProtectedRoute>; }
function ProtectedAssessment() { return <ProtectedRoute><AssessmentPage /></ProtectedRoute>; }
function ProtectedRoadmap() { return <ProtectedRoute><RoadmapPage /></ProtectedRoute>; }

const router = createBrowserRouter([
  {
    path: '/',
    element: <AuthProvider><Layout /></AuthProvider>,
    children: [
      { index: true, element: <Navigate to="/dashboard" /> },
      { path: 'login', element: <LoginGuard /> },
      { path: 'dashboard', element: <ProtectedDashboard /> },
      { path: 'predict', element: <ProtectedPrediction /> },
      { path: 'skills', element: <ProtectedSkillGap /> },
      { path: 'assessment', element: <ProtectedAssessment /> },
      { path: 'roadmaps', element: <ProtectedRoadmap /> },
      { path: '*', element: <Navigate to="/dashboard" /> },
    ]
  }
]);

export default function App() {
  return <RouterProvider router={router} />;
}