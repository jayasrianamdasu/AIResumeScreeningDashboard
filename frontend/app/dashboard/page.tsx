'use client';

import { useEffect, useState } from 'react';
import { Briefcase, Users, Award, AlertCircle, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Activity {
  candidate_name: string;
  job_title: string;
  match_score: number;
  uploaded_at: string;
}

interface Stats {
  total_jobs: number;
  total_resumes: number;
  shortlisted: number;
  average_match_rate: number;
  recent_activity: Activity[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/dashboard/stats`)
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch dashboard stats:", err);
        setLoading(false);
      });
  }, []);

  const formatTimeAgo = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen text-slate-100">
      <div className="mb-10 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Recruitment Analytics</h1>
          <p className="text-slate-400 mt-2 text-lg">Real-time candidate metrics and screening statistics.</p>
        </div>
        <Link
          href="/jobs/new"
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-all duration-200"
        >
          + Post Job
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <p className="text-slate-400 text-lg">Loading statistics...</p>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
              <div className="w-12 h-12 bg-blue-950/50 text-blue-400 rounded-2xl flex items-center justify-center mb-6">
                <Briefcase size={24} />
              </div>
              <p className="text-slate-400 text-sm font-semibold tracking-wide uppercase">Active Openings</p>
              <p className="text-5xl font-extrabold text-white mt-3">{stats?.total_jobs || 0}</p>
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full translate-x-8 -translate-y-8 group-hover:scale-125 transition-transform duration-500" />
            </div>

            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
              <div className="w-12 h-12 bg-indigo-950/50 text-indigo-400 rounded-2xl flex items-center justify-center mb-6">
                <Users size={24} />
              </div>
              <p className="text-slate-400 text-sm font-semibold tracking-wide uppercase">Screened Resumes</p>
              <p className="text-5xl font-extrabold text-white mt-3">{stats?.total_resumes || 0}</p>
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full translate-x-8 -translate-y-8 group-hover:scale-125 transition-transform duration-500" />
            </div>

            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
              <div className="w-12 h-12 bg-emerald-950/50 text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
                <Award size={24} />
              </div>
              <p className="text-slate-400 text-sm font-semibold tracking-wide uppercase">Avg Match Rate</p>
              <p className="text-5xl font-extrabold text-white mt-3">{stats?.average_match_rate || 0}%</p>
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full translate-x-8 -translate-y-8 group-hover:scale-125 transition-transform duration-500" />
            </div>

            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
              <div className="w-12 h-12 bg-amber-950/50 text-amber-400 rounded-2xl flex items-center justify-center mb-6">
                <AlertCircle size={24} />
              </div>
              <p className="text-slate-400 text-sm font-semibold tracking-wide uppercase">Shortlisted Candidates</p>
              <p className="text-5xl font-extrabold text-white mt-3">{stats?.shortlisted || 0}</p>
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full translate-x-8 -translate-y-8 group-hover:scale-125 transition-transform duration-500" />
            </div>
          </div>

          {/* Activity Section */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-8">
              <Clock className="text-slate-400" size={20} />
              <h2 className="text-2xl font-bold text-white">Recent Candidate Submissions</h2>
            </div>

            {(!stats?.recent_activity || stats.recent_activity.length === 0) ? (
              <div className="text-center py-12 text-slate-500">
                No recent activity. Upload resumes to see live metrics here!
              </div>
            ) : (
              <div className="divide-y divide-slate-800">
                {stats.recent_activity.map((activity, idx) => (
                  <div key={idx} className="flex items-center justify-between py-5 hover:bg-slate-900/20 -mx-8 px-8 transition-colors group">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-blue-950/50 text-blue-400 rounded-xl flex items-center justify-center shrink-0">
                        <Users size={20} />
                      </div>
                      <div>
                        <p className="font-semibold text-white group-hover:text-blue-400 transition-colors">{activity.candidate_name}</p>
                        <p className="text-sm text-slate-400 mt-1">
                          Screened for <span className="font-medium text-slate-200">{activity.job_title}</span> • {formatTimeAgo(activity.uploaded_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`px-4 py-1.5 rounded-xl font-bold text-sm text-white
                        ${activity.match_score >= 75 ? 'bg-green-600' :
                          activity.match_score >= 50 ? 'bg-yellow-600' : 'bg-red-600'}`}>
                        {activity.match_score}% Match
                      </div>
                      <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-200 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}