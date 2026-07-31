/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Chatbot from './components/Chatbot';
import Login from './components/Login';
import PredictionsPage from './components/PredictionsPage';
import AlertsPage from './components/AlertsPage';
import Settings from './components/Settings';
import Storefront from './components/Storefront';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { currentUser, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#fcfbf9]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b5a2b]"></div></div>;
  if (!currentUser) return <Navigate to="/login" />;
  
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Storefront />} />
          <Route path="/admin" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="predictions" element={<PredictionsPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="chat" element={<Chatbot />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}
