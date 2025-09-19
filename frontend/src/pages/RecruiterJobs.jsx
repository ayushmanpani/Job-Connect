// src/pages/RecruiterJobs.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Briefcase, MapPin, Info, Users, PlusCircle } from "lucide-react";

export default function RecruiterJobs() {
  const { user, authHeaders } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      setError("You must be logged in to view this page.");
      return;
    }
    if (user.role !== "recruiter") {
      setError("Access denied. Please register as a recruiter to post and view jobs.");
      return;
    }

    const fetchJobs = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/jobs/recruiter",
          authHeaders()
        );
        setJobs(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load jobs");
      }
    };

    fetchJobs();
  }, [user]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-8">Your Posted Jobs</h1>

      {jobs.length === 0 ? (
        <p className="text-center text-gray-600">You haven’t posted any jobs yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800">{job.title}</h2>
                <Briefcase className="text-blue-600" size={24} />
              </div>

              <p className="text-gray-700 font-medium">{job.company}</p>

              <div className="flex items-center text-gray-500 mt-2">
                <MapPin size={18} className="mr-1" />
                <span>{job.location}</span>
              </div>

              <div className="flex mt-4 space-x-4">
                <button
                  onClick={() => navigate(`/jobs/${job._id}`)}
                  className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
                >
                  <Info size={18} className="mr-1" />
                  More Details
                </button>

                <button
                  onClick={() => navigate(`/myjobs/${job._id}`)}
                  className="flex items-center text-green-600 hover:text-green-800 font-medium"
                >
                  <Users size={18} className="mr-1" />
                  View Applicants
                </button>
              </div>
            </div>
          ))}

          {/* Post New Job Button at the end */}
          <div
            onClick={() => navigate("/jobs/new")}
            className="flex flex-col items-center justify-center bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl p-6 hover:bg-gray-200 cursor-pointer transition"
          >
            <PlusCircle className="text-blue-600 mb-2" size={36} />
            <span className="text-blue-600 font-semibold text-lg">Post New Job</span>
          </div>
        </div>
      )}
    </div>
  );
}
