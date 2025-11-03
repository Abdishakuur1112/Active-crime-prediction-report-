import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Layout from './components/Layout';

// Import Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminUploadPage from './pages/AdminUploadPage';
import DashboardPage from './pages/DashboardPage';
// Add a "My Profile" page
// import ProfilePage from './pages/ProfilePage';

// Placeholder for profile page
const ProfilePage = () => <div>Profile Page (Private)</div>;

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes (No Layout) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Private Routes (Wrapped in Layout) */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout>
                <DashboardPage />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Layout>
                <ProfilePage /> {/* Add route for profile page */}
              </Layout>
            </PrivateRoute>
          }
        />
        
        {/* Admin-Only Routes */}
        <Route
          path="/upload"
          element={
            <AdminRoute>
              <Layout>
                <AdminUploadPage />
              </Layout>
            </AdminRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;