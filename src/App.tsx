import React, { ReactNode } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./assets/css/App.css";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import Clients from "./pages/Clients";
import Sales from "./pages/Sales";
import Users from "./pages/Users";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Интерфейс для props компонента защищенных маршрутов
interface ProtectedRouteProps {
  children: ReactNode;
}

// Компонент для защищенных маршрутов
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { currentUser } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
};

// Компоненты с проверкой прав доступа
const ClientsRoute = () => {
  const { hasPermission } = useAuth();
  
  if (!hasPermission('clients.view')) {
    return <Navigate to="/" />;
  }
  
  return <Clients />;
};

const SalesRoute = () => {
  const { hasPermission } = useAuth();
  
  if (!hasPermission('sales.view')) {
    return <Navigate to="/" />;
  }
  
  return <Sales />;
};

const ReportsRoute = () => {
  const { hasPermission } = useAuth();
  
  if (!hasPermission('reports.view')) {
    return <Navigate to="/" />;
  }
  
  return <Reports />;
};

const UsersRoute = () => {
  const { hasPermission } = useAuth();
  
  if (!hasPermission('users.view')) {
    return <Navigate to="/" />;
  }
  
  return <Users />;
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <Layout>
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            </Layout>
          } />
          
          <Route path="/clients" element={
            <Layout>
              <ProtectedRoute>
                <ClientsRoute />
              </ProtectedRoute>
            </Layout>
          } />
          
          <Route path="/sales" element={
            <Layout>
              <ProtectedRoute>
                <SalesRoute />
              </ProtectedRoute>
            </Layout>
          } />
          
          <Route path="/reports" element={
            <Layout>
              <ProtectedRoute>
                <ReportsRoute />
              </ProtectedRoute>
            </Layout>
          } />
          
          <Route path="/users" element={
            <Layout>
              <ProtectedRoute>
                <UsersRoute />
              </ProtectedRoute>
            </Layout>
          } />
          
          <Route path="/profile" element={
            <Layout>
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            </Layout>
          } />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
