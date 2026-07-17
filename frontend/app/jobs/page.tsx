'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Job {
  id: number;
  title: string;
  location: string;
  experience_required: string;
  candidates_count: number;
  status: string;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/jobs/`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setJobs(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch jobs:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen text-slate-100">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Job Openings</h1>
          <p className="text-slate-400 mt-2 text-lg">Manage all active job positions</p>
        </div>

        <Link 
          href="/jobs/new" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-colors shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-transform duration-200"
        >
          + Post New Job
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <p className="text-slate-400 text-lg">Loading job openings...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/40 border border-slate-800/80 rounded-3xl">
          <p className="text-slate-400 text-lg">No job openings posted yet</p>
          <p className="text-slate-500 mt-2">Click "+ Post New Job" to list your first vacancy</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <Link 
              key={job.id} 
              href={`/candidates/${job.id}`}
              className="block group"
            >
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group-hover:border-blue-500/50">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{job.title}</h3>
                    <p className="text-slate-400 text-sm">{job.location} • {job.experience_required}</p>
                  </div>
                  <span className="bg-green-950/50 text-green-400 border border-green-900/30 text-xs px-3 py-1 rounded-xl font-semibold capitalize">
                    {job.status || "Active"}
                  </span>
                </div>

                <div className="mt-8 flex items-center justify-between">
                  <div>
                    <p className="text-4xl font-extrabold text-white">{job.candidates_count}</p>
                    <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase mt-1">Candidates</p>
                  </div>
                  <div className="text-xs font-semibold text-slate-400 bg-slate-800/60 px-3 py-1 rounded-xl">Full-time</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}