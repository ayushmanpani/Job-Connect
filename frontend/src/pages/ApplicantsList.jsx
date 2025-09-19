// src/pages/MyApplications.jsx
import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { FileText } from "lucide-react";
import { useParams } from "react-router-dom";


export default function MyApplications() {
  const { jobId } = useParams();
  const { user, authHeaders } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/applications/${jobId}`,
          authHeaders()
        );
        console.log("Fetched applications:", res.data);
        setApplications(res.data.applications);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching applications:", error.response?.data || error.message);
        setLoading(false);
      }
    };

    if (jobId) fetchApplications();
  }, [jobId]);

  const handleDownload = (url) => {
    if (!url) return;
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 to-purple-50">
      {/* <Navbar user={user} /> */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          My Applications
        </h1>

        {loading ? (
          <p className="text-gray-600">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="text-gray-600">No applications found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {applications.map((app) => {
              let bgColor = "bg-yellow-100"; // default pending/reviewed
              if (app.status === "accepted") bgColor = "bg-green-100";
              else if (app.status === "rejected") bgColor = "bg-red-100";
              else if (app.status === "withdrawn") bgColor = "bg-gray-200";

              const isWithdrawn = app.status === "withdrawn";

              return (
                <div
                  key={app._id}
                  className={`${bgColor} p-6 rounded-2xl shadow-lg flex flex-col justify-between`}
                >
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                      {app.job.title}
                    </h2>
                    <p className="text-gray-600 mb-1">
                      <span className="font-medium">Company:</span>{" "}
                      {app.job.company}
                    </p>
                    <p className="text-gray-600 mb-1">
                      <span className="font-medium">Location:</span>{" "}
                      {app.job.location}
                    </p>
                    <p className="text-gray-600 mb-1">
                      <span className="font-medium">Status:</span>{" "}
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </p>
                    <p className="text-gray-600 mb-1">
                      <span className="font-medium">Cover Letter:</span>{" "}
                      {app.coverLetter || "N/A"}
                    </p>
                    <p className="text-gray-600 mb-1">
                      <span className="font-medium">Applied On:</span>{" "}
                      {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="mt-4 flex space-x-4">
                    <button
                      onClick={() => handleDownload(`http://localhost:5000/${app.resume}`)}
                      disabled={isWithdrawn}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium shadow ${
                        isWithdrawn
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      <FileText size={20} />
                      <span>View Resume</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
