import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { Button } from "@/components/ui/button";

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, authHeaders } = useContext(AuthContext);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  // const [applyStatus, setApplyStatus] = useState("");

  // Fetch job details
  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/jobs/${id}`);
        setJob(res.data);
      } catch (err) {
        console.error("Failed to fetch job:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  // Apply to job
  const handleApply = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    else{
      // navigate("/jobs/")
      console.log("Navigating to:", `/jobs/${id}/apply`);
      navigate(`/jobs/${id}/apply`);

    }

    // try {
    //   await axios.post(
    //     "http://localhost:5000/api/applications",
    //     {
    //       job: job._id,
    //       jobseeker: user.id,
    //       coverLetter: "",
    //       resume: "path_or_url_to_resume.pdf", // replace with real file upload handling
    //     },
    //     authHeaders()
    //   );
    //   setApplyStatus("Application submitted successfully!");
    // } catch (err) {
    //   console.error(err);
    //   setApplyStatus(
    //     err.response?.data?.message || "Failed to submit application"
    //   );
    // }
  };

  if (loading) return <p className="text-center mt-20">Loading...</p>;
  if (!job) return <p className="text-center mt-20">Job not found.</p>;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-xl rounded-3xl mt-10">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">{job.title}</h1>
      <p className="text-gray-600 font-semibold mb-2">{job.company}</p>
      <p className="text-gray-500 mb-2">
        <span className="font-semibold">Location:</span> {job.location}
      </p>
      <p className="text-gray-500 mb-2">
        <span className="font-semibold">Tags:</span>{" "}
        {job.tags?.join(", ") || "None"}
      </p>
      <p className="text-gray-500 mb-4">
        <span className="font-semibold">Recruiter:</span> {job.recruiter?.name}
      </p>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">Job Description</h2>
        <p className="text-gray-700">{job.description}</p>
      </div>

      {/* {applyStatus && (
        <p className="mb-4 text-green-600 font-medium">{applyStatus}</p>
      )} */}

      {/* <Button onClick={handleApply} className="bg-blue-600 hover:bg-blue-700">
        Apply Now
      </Button> */}
      {user && user.role === "jobseeker" ? (
        <Button onClick={handleApply} className="bg-blue-600 hover:bg-blue-700">
          Apply Now
        </Button>
      ) : (
        <p className="text-gray-500 mt-4">
          {user
            ? "Register as a JobSeeker to apply for this job."
            : "Please log in to apply for this job."}
        </p>
      )}

    </div>
  );
}
