// src/components/Navbar.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, UserCircle, LogIn, UserPlus } from "lucide-react";

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <div
        className="text-2xl font-bold text-blue-600 cursor-pointer hover:text-blue-700 transition"
        onClick={() => navigate("/")}
      >
        JobConnect
      </div>

      <div className="flex items-center space-x-6">
        {user ? (
          <>
            <button
              onClick={() => navigate("/profile")}
              className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition px-3 py-2 rounded-lg hover:bg-blue-50"
            >
              <UserCircle size={24} />
              <span className="font-medium">Profile</span>
            </button>

            <button
              onClick={onLogout}
              className="flex items-center space-x-1 text-gray-700 hover:text-red-600 transition px-3 py-2 rounded-lg hover:bg-red-50"
            >
              <LogOut size={24} />
              <span className="font-medium">Logout</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => navigate("/login")}
              className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition px-3 py-2 rounded-lg hover:bg-blue-50"
            >
              <LogIn size={24} />
              <span className="font-medium">Login</span>
            </button>

            <button
              onClick={() => navigate("/register")}
              className="flex items-center space-x-1 text-gray-700 hover:text-green-600 transition px-3 py-2 rounded-lg hover:bg-green-50"
            >
              <UserPlus size={24} />
              <span className="font-medium">Register</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
