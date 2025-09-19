// src/pages/MyApplications.jsx
import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";
import { FileText, XCircle } from "lucide-react";

export default function MyApplications() {
  const { user, authHeaders } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/applications/my-applications",
          authHeaders()
        );
        setApplications(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Error fetching applications");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 border-green-400";
      case "rejected":
        return "bg-red-100 border-red-400";
      case "withdrawn":
        return "bg-gray-200 border-gray-400";
      default:
        return "bg-yellow-100 border-yellow-400";
    }
  };

  const handleWithdraw = async (appId) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/applications/${appId}/withdraw`,
        authHeaders()
      );
      setApplications((prev) =>
        prev.map((app) =>
          app._id === appId ? { ...app, status: "withdrawn" } : app
        )
      );
      setActionMessage("Application withdrawn successfully!");
      setTimeout(() => setActionMessage(""), 3000);
    } catch (err) {
      setActionMessage(err.response?.data?.message || "Error withdrawing application");
      setTimeout(() => setActionMessage(""), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 to-purple-50">
      {/* <Navbar user={user} /> */}

      {actionMessage && (
        <div className="fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded shadow-lg z-50">
          {actionMessage}
        </div>
      )}

      <section className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">My Applications</h1>

        {loading ? (
          <p className="text-gray-500 text-lg">Loading applications...</p>
        ) : error ? (
          <p className="text-red-500 text-lg">{error}</p>
        ) : applications.length === 0 ? (
          <p className="text-gray-500 text-lg">You have not applied to any jobs yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {applications.map((app) => (
              <div
                key={app._id}
                className={`border-2 rounded-2xl p-6 shadow-lg transition hover:shadow-2xl ${getStatusColor(app.status)}`}
              >
                <h2 className="text-xl font-semibold text-gray-800 mb-2">{app.job.title}</h2>
                <p className="text-gray-600 mb-1"><strong>Company:</strong> {app.job.company}</p>
                <p className="text-gray-600 mb-1"><strong>Location:</strong> {app.job.location}</p>
                <p className="text-gray-600 mb-1"><strong>Status:</strong> {app.status}</p>
                <p className="text-gray-600 mb-1"><strong>Applied On:</strong> {new Date(app.createdAt).toLocaleDateString()}</p>
                {app.coverLetter && (
                  <p className="text-gray-600 mb-2"><strong>Cover Letter:</strong> {app.coverLetter}</p>
                )}

                <div className="flex space-x-3 mt-3">
                  <a
                    href={`http://localhost:5000/${app.resume}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-xl shadow hover:bg-blue-700 transition"
                  >
                    <FileText size={20} />
                    <span>View Resume</span>
                  </a>

                  {app.status !== "withdrawn" && app.status !== "accepted" && (
                    <button
                      onClick={() => handleWithdraw(app._id)}
                      className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-xl shadow hover:bg-red-700 transition"
                    >
                      <XCircle size={20} />
                      <span>Withdraw</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
