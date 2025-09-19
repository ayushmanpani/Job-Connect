import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ExploreJobs from './pages/ExploreJobs';
import JobDetails from './pages/JobDetails';
import ApplyJob from './pages/ApplyJob';
import RecruiterJobs from './pages/RecruiterJobs';
import ApplicantsList from './pages/ApplicantsList';
import MyApplications from './pages/MyApplications';

function App() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const hideNavbar = ['/login', '/register'].includes(location.pathname);

  return (
    <>
      {!hideNavbar && <Navbar user={user} onLogout={logout} />}
      <Routes>
        {/* Home page */}
        <Route path="/" element={<Dashboard isHome={true} />} /> //isHome = false by default
        {/* Dashboard page (after login) */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs" element={<ExploreJobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/jobs/:id/apply" element={<ApplyJob />} />
        <Route path="/myjobs" element={<RecruiterJobs />} />
        <Route path="/myjobs/:jobId" element={<ApplicantsList />} />
        <Route path="/myapplications" element={<MyApplications />} />
      </Routes>
    </>
  );
}

export default App;
