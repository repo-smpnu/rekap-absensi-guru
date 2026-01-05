import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UploadRekap from './pages/UploadRekap';
import DataKehadiran from './pages/DataKehadiran';
import RekapBulanan from './pages/RekapBulanan';
import Teachers from './pages/Teachers';
import Jadwal from './pages/Jadwal';
import RekapJp from './pages/RekapJp';
import { useRole, ROLES } from './utils/roleGuard';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const role = useRole();
  if (!role) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<Layout />}>
          <Route path="/" element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.PIKET, ROLES.GURU]}>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/upload" element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.PIKET]}>
              <UploadRekap />
            </ProtectedRoute>
          } />

          <Route path="/data" element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.PIKET, ROLES.GURU]}>
              <DataKehadiran />
            </ProtectedRoute>
          } />

          <Route path="/rekap" element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.PIKET, ROLES.GURU]}>
              <RekapBulanan />
            </ProtectedRoute>
          } />

          <Route path="/teachers" element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.PIKET, ROLES.GURU]}>
              <Teachers />
            </ProtectedRoute>
          } />

          <Route path="/jadwal" element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.PIKET, ROLES.GURU]}>
              <Jadwal />
            </ProtectedRoute>
          } />

          <Route path="/rekap-jp" element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <RekapJp />
            </ProtectedRoute>
          } />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
