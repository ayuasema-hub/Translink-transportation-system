import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import BookTripPage from './pages/public/BookTripPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

// Passenger Pages
import PassengerDashboard from './pages/passenger/PassengerDashboard';
import PassengerBookingsPage from './pages/passenger/PassengerBookingsPage';
import PassengerNotificationsPage from './pages/passenger/PassengerNotificationsPage';
import PassengerProfilePage from './pages/passenger/PassengerProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminVehiclesPage from './pages/admin/AdminVehiclesPage';
import AdminDriversPage from './pages/admin/AdminDriversPage';
import AdminRoutesPage from './pages/admin/AdminRoutesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminOperationsPage from './pages/admin/AdminOperationsPage';

// Operator Pages
import OperatorDashboard from './pages/operator/OperatorDashboard';
import OperatorSchedulesPage from './pages/operator/OperatorSchedulesPage';
import OperatorAvailabilityPage from './pages/operator/OperatorAvailabilityPage';
import OperatorSubstitutionsPage from './pages/operator/OperatorSubstitutionsPage';
import OperatorHistoryPage from './pages/operator/OperatorHistoryPage';

// Driver Pages
import DriverDashboard from './pages/driver/DriverDashboard';
import DriverProfilePage from './pages/driver/DriverProfilePage';

// Shared Reports
import ReportsPage from './pages/shared/ReportsPage';

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/book" element={<BookTripPage />} />

            {/* Passenger */}
            <Route
              path="/passenger"
              element={
                <ProtectedRoute allowedRoles={['Passenger']}>
                  <PassengerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/passenger/bookings"
              element={
                <ProtectedRoute allowedRoles={['Passenger']}>
                  <PassengerBookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/passenger/notifications"
              element={
                <ProtectedRoute allowedRoles={['Passenger']}>
                  <PassengerNotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/passenger/profile"
              element={
                <ProtectedRoute allowedRoles={['Passenger']}>
                  <PassengerProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/vehicles"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminVehiclesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/drivers"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminDriversPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/routes"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminRoutesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/operations"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminOperationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />

            {/* Operator */}
            <Route
              path="/operator"
              element={
                <ProtectedRoute allowedRoles={['Operator']}>
                  <OperatorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/operator/schedules"
              element={
                <ProtectedRoute allowedRoles={['Operator']}>
                  <OperatorSchedulesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/operator/availability"
              element={
                <ProtectedRoute allowedRoles={['Operator']}>
                  <OperatorAvailabilityPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/operator/substitutions"
              element={
                <ProtectedRoute allowedRoles={['Operator']}>
                  <OperatorSubstitutionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/operator/history"
              element={
                <ProtectedRoute allowedRoles={['Operator']}>
                  <OperatorHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/operator/reports"
              element={
                <ProtectedRoute allowedRoles={['Operator']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />

            {/* Driver */}
            <Route
              path="/driver"
              element={
                <ProtectedRoute allowedRoles={['Driver']}>
                  <DriverDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver/profile"
              element={
                <ProtectedRoute allowedRoles={['Driver']}>
                  <DriverProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ToastProvider>
  );
}
