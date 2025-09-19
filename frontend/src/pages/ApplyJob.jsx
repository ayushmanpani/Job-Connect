import React, { useState, useEffect, useContext } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { User, Briefcase, MapPin, FileText, Upload } from "lucide-react";

export default function ApplyJob() {
  const { id } = useParams(); // Job ID from route
  const { user, authHeaders } = useContext(AuthContext);

  const [job, setJob] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/jobs/${id}`);
        setJob(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load job details.");
      }
    };
    fetchJob();
  }, [id]);

  const handleFileChange = (e) => setResumeFile(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setError("Please upload a resume.");
      return;
    }
    setError("");

    const formData = new FormData();
    formData.append("resume", resumeFile);
    formData.append("coverLetter", coverLetter);

    try {
      await axios.post(
        `http://localhost:5000/api/applications/${id}`,
        formData,
        {
          headers: { 
            ...authHeaders().headers,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setMessage("Application submitted successfully!");
      setCoverLetter("");
      setResumeFile(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit application");
      setMessage("");
    }
  };

  if (!job) return <p className="text-center mt-10 text-gray-600">Loading job details...</p>;

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white shadow-2xl rounded-3xl mt-10">
      {/* Job Header */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Briefcase size={32} className="text-blue-600" />
          {job.title}
        </h1>
        <p className="text-gray-600 flex items-center gap-2 mb-1">
          <User size={18} className="text-gray-500" /> {job.recruiter?.name}
        </p>
        <p className="text-gray-600 flex items-center gap-2 mb-1">
          <MapPin size={18} className="text-gray-500" /> {job.location}
        </p>
        <p className="text-gray-600 flex items-center gap-2 mb-1">
          <FileText size={18} className="text-gray-500" /> {job.company}
        </p>
      </div>

      {/* Job Description */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">Job Description</h2>
        <p className="text-gray-700 leading-relaxed">{job.description}</p>
      </div>

      {/* Application Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-gray-700 font-medium mb-2">Cover Letter (optional)</label>
          <textarea
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={5}
            placeholder="Write a short cover letter..."
            className="border border-gray-300 rounded-xl w-full p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="flex text-gray-700 font-medium mb-2 items-center gap-2">
            <Upload size={18} className="text-gray-500" />
            Upload Resume
          </label>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            className="w-full border border-gray-300 rounded-xl p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {message && <p className="text-green-600 font-medium">{message}</p>}
        {error && <p className="text-red-600 font-medium">{error}</p>}

        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-semibold py-3 rounded-2xl shadow-lg hover:bg-blue-700 transition flex justify-center items-center gap-2"
        >
          Apply Now
        </button>
      </form>
    </div>
  );
}
