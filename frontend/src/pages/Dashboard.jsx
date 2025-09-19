import { useNavigate } from "react-router-dom";
import React, { useContext, useState } from "react";
import Navbar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";
import { Briefcase, PlusCircle, Search, BriefcaseBusiness } from "lucide-react";

export default function Dashboard({ isHome = false }) {
  const { user, login, logout } = useContext(AuthContext);
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const navigate = useNavigate();

  const handleProtectedNavigation = (navigateTo, navigate) => {
    if (!user) {
      setShowLoginAlert(true);
      setTimeout(() => setShowLoginAlert(false), 3000);
      return;
    }
    navigate(navigateTo);
  };


  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 to-purple-50">
      {/* <Navbar user={user} onLogout={logout} /> */}

      {showLoginAlert && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded shadow-lg z-50">
          Please login first!
        </div>
      )}

      <section className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center bg-white shadow-xl rounded-3xl mb-10">
        <div className="w-full md:w-1/2">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Welcome to JobConnect 🚀
          </h1>
          <p className="text-gray-600 text-lg mb-6">
            The modern job portal connecting job seekers with recruiters.
          </p>
        <button className="bg-blue-600 text-white px-6 py-3 rounded-2xl shadow-lg hover:bg-blue-700 transition duration-300" onClick={() => navigate("/jobs")}>
            Explore Jobs
        </button>
        </div>
        <div className="w-full md:w-1/2 flex justify-center mt-6 md:mt-0">
          <div className="bg-gray-200 w-80 h-56 rounded-3xl flex items-center justify-center text-gray-500 text-lg font-semibold">
            <img
              src="../assets/21404.jpg"
              alt="Hero Illustration"
              className="bg-gray-200 w-80 h-56 rounded-3xl object-cover"
            />
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-semibold text-gray-800 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 shadow-lg rounded-2xl flex items-center space-x-4 cursor-pointer hover:shadow-2xl transition duration-300">
            <Search size={36} className="text-blue-600" />
            <div onClick={() => navigate("/jobs")}>
              <h3 className="font-semibold text-xl">Search Jobs</h3>
              <p className="text-gray-500 text-sm">Browse available job listings.</p>
            </div>
          </div>

          <div className="bg-white p-6 shadow-lg rounded-2xl flex items-center space-x-4 cursor-pointer hover:shadow-2xl transition duration-300">
            <BriefcaseBusiness size={36} className="text-green-600" />
            <div onClick={() => handleProtectedNavigation("/myjobs", navigate)}>
              <h3 className="font-semibold text-xl">My Jobs</h3>
              <p className="text-gray-500 text-sm">View your jobs.</p>
            </div>
          </div>

          <div className="bg-white p-6 shadow-lg rounded-2xl flex items-center space-x-4 cursor-pointer hover:shadow-2xl transition duration-300">
            <Briefcase size={36} className="text-purple-600" />
            <div  onClick={() => handleProtectedNavigation("/myapplications", navigate)}>
              <h3 className="font-semibold text-xl">My Applications</h3>
              <p className="text-gray-500 text-sm">View your applications.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
