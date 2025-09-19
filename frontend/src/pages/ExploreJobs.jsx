import React, { useState, useEffect, useContext } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

export default function ExploreJobs() {
  const [jobs, setJobs] = useState([]);
  const [displayedJobs, setDisplayedJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();
  const { user, loading } = useContext(AuthContext);
  if (loading) {
    return <p>Loading...</p>; // or a spinner
  }
  // Initial fetch of all jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/jobs");
        setJobs(res.data);
        setDisplayedJobs(res.data);
      } catch (err) {
        console.error("Failed to fetch jobs:", err);
      }
    };
    fetchJobs();
  }, []);

  // Filter jobs whenever search or location changes
  useEffect(() => {
    if (!search && !location) {
      setDisplayedJobs(jobs);
    } else {
      const lowerSearch = search.toLowerCase();
      const lowerLocation = location.toLowerCase();

      const filtered = jobs.filter((job) => {
        const matchesKeyword =
          !search ||
          job.title.toLowerCase().includes(lowerSearch) ||
          job.company.toLowerCase().includes(lowerSearch);
        const matchesLocation =
          !location || job.location.toLowerCase().includes(lowerLocation);
        return matchesKeyword && matchesLocation;
      });

      setDisplayedJobs(filtered);
    }
  }, [search, location, jobs]);

  const handleMoreDetails = (id) => navigate(`/jobs/${id}`);
  const handleApply = (id) => navigate(`/jobs/${id}/apply`);

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 to-purple-50 p-6">
      <h1 className="text-3xl font-bold text-gray-800 text-center mb-8">
        Explore Jobs
      </h1>

      {/* Search bar */}
      <div className="flex flex-col md:flex-row justify-center gap-4 mb-6">
        <Input
          type="text"
          placeholder="Search by title or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md"
        />
        <Input
          type="text"
          placeholder="Search by location..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full max-w-md"
        />
      </div>

      {/* Jobs list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedJobs.length > 0 ? (
          displayedJobs.map((job) => (
            <Card
              key={job._id}
              className="shadow-lg hover:shadow-2xl transition rounded-2xl"
            >
              <CardContent className="p-4 space-y-3">
                <h2 className="text-xl font-semibold text-gray-800">
                  {job.title}
                </h2>
                <p className="text-gray-600 font-medium">{job.company}</p>
                <p className="text-gray-500 text-sm">{job.location}</p>

                <div className="flex justify-between mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMoreDetails(job._id)}
                  >
                    More Details
                  </Button>
                  {user && user.role === "jobseeker" ? (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleApply(job._id)}
                    >
                      Apply
                    </Button>
                  ) : (
                    <Button
                      variant="default"
                      size="sm"
                      disabled
                      title={
                        user
                          ? "Only jobseekers can apply"
                          : "Please log in to apply"
                      }
                    >
                      Apply
                    </Button>
                  )}
                  
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-center text-gray-500 col-span-full">
            No jobs found.
          </p>
        )}
      </div>
    </div>
  );
}
