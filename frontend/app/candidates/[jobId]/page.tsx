'use client';

import { useState, useEffect } from 'react';
import { Upload, Loader2, User, CheckCircle, AlertTriangle, ShieldAlert, Mail, Phone, Calendar } from 'lucide-react';
import Link from 'next/link';
import ScoreRing from '../../components/ScoreRing';

interface Candidate {
  id: number;
  name: string;
  email: string;
  phone: string;
  matchPercentage: number;
  matchedSkills: string[];
  totalSkills: number;
  experience: string;
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  biasScore: number;
  biasFlags: string[];
  aiSummary: string;
}

interface Job {
  id: number;
  title: string;
  required_skills: string[];
  location: string;
  experience_required: string;
}

const parseSkills = (skills: any): string[] => {
  if (!skills) return [];
  if (Array.isArray(skills)) {
    return skills;
  }
  if (typeof skills === 'string') {
    if (skills.startsWith('[') && skills.endsWith(']')) {
      try {
        const parsed = JSON.parse(skills);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return skills.split(',').map((s: string) => s.trim()).filter(Boolean);
  }
  return [];
};

const parseArray = (val: any): string[] => {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val;
  }
  if (typeof val === 'string') {
    if (val.startsWith('[') && val.endsWith(']')) {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [val];
  }
  return [];
};

export default function CandidatesPage({ params }: { params: Promise<{ jobId: string }> }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [job, setJob] = useState<Job | null>(null);
  const [jobId, setJobId] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then((p) => setJobId(p.jobId));
  }, [params]);

  // Fetch job details and candidates list
  useEffect(() => {
    if (!jobId) return;

    const fetchData = async () => {
      try {
        const jobRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/jobs/`);
        let reqSkills: string[] = [];

        if (jobRes.ok) {
          const jobs = await jobRes.json();
          const found = jobs.find((j: any) => j.id === parseInt(jobId));
          if (found) {
            setJob(found);
            reqSkills = found.required_skills || [];
          }
        }

        const candidatesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/resumes/${jobId}`);
        if (candidatesRes.ok) {
          const data = await candidatesRes.json();
          if (Array.isArray(data)) {
            const mapped = data.map((res: any) => {
              const candidateSkills = parseSkills(res.skills);
              const candidateSkillsLower = candidateSkills.map((s: string) => s.toLowerCase());
              const missing = reqSkills.filter((s: string) => !candidateSkillsLower.includes(s.toLowerCase()));

              return {
                id: res.id,
                name: res.candidate_name || "Unknown Candidate",
                email: res.candidate_email || "No email",
                phone: res.candidate_phone || "No phone",
                matchPercentage: Math.round(res.match_score || 0),
                matchedSkills: candidateSkills,
                totalSkills: candidateSkills.length + missing.length,
                experience: res.experience_years !== undefined ? `${res.experience_years} years` : "Not specified",
                missingSkills: missing,
                strengths: parseArray(res.strengths),
                weaknesses: parseArray(res.weaknesses),
                biasScore: res.bias_score || 0,
                biasFlags: parseArray(res.bias_flags),
                aiSummary: res.ai_summary || ""
              };
            });
            setCandidates(mapped);
          }
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [jobId]);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobId', jobId);

    try {
      const response = await fetch('/api/upload-resume', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success && data.analysis) {
        const analysis = data.analysis;

        const newCandidate: Candidate = {
          id: Date.now(),
          name: analysis.name && analysis.name !== "Name not found" ? analysis.name : "Unknown Candidate",
          email: analysis.email && analysis.email !== "Email not found" ? analysis.email : "No email found",
          phone: analysis.phone || "No phone",
          matchPercentage: analysis.match_percentage || 0,
          matchedSkills: analysis.matched_skills || [],
          totalSkills: analysis.total_skills || (analysis.matched_skills?.length || 0) + (analysis.missing_skills?.length || 0),
          experience: analysis.experience || "Not specified",
          missingSkills: analysis.missing_skills || [],
          strengths: data.strengths || [],
          weaknesses: data.weaknesses || [],
          biasScore: data.bias_score || 0,
          biasFlags: data.bias_flags || [],
          aiSummary: data.ai_summary || ""
        };

        const refreshRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/resumes/${jobId}`);
        if (refreshRes.ok) {
          const freshData = await refreshRes.json();
          const reqSkills = job?.required_skills || [];
          const mapped = freshData.map((res: any) => {
            const candidateSkills = parseSkills(res.skills);
            const candidateSkillsLower = candidateSkills.map((s: string) => s.toLowerCase());
            const missing = reqSkills.filter((s: string) => !candidateSkillsLower.includes(s.toLowerCase()));

            return {
              id: res.id,
              name: res.candidate_name || "Unknown Candidate",
              email: res.candidate_email || "No email",
              phone: res.candidate_phone || "No phone",
              matchPercentage: Math.round(res.match_score || 0),
              matchedSkills: candidateSkills,
              totalSkills: candidateSkills.length + missing.length,
              experience: res.experience_years !== undefined ? `${res.experience_years} years` : "Not specified",
              missingSkills: missing,
              strengths: parseArray(res.strengths),
              weaknesses: parseArray(res.weaknesses),
              biasScore: res.bias_score || 0,
              biasFlags: parseArray(res.bias_flags),
              aiSummary: res.ai_summary || ""
            };
          });
          setCandidates(mapped);
        } else {
          setCandidates([newCandidate, ...candidates]);
        }
      } else {
        alert("Failed to process resume. Please try again.");
      }
    } catch (error) {
      console.error(error);
      alert("Upload failed. Please check if backend is running.");
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen text-slate-100">
      <div className="mb-6">
        <Link href="/jobs" className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 transition-colors">
          &larr; Back to Job Openings
        </Link>
      </div>

      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Candidate Pool</h1>
          <p className="text-slate-400 mt-2 text-lg">
            {job ? `Screening for: ${job.title} • ${job.location}` : `For Job #${jobId}`}
          </p>
        </div>

        <label className={`bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3.5 rounded-2xl font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-green-500/20 hover:scale-[1.02] transition-all duration-200 ${isUploading ? 'opacity-75' : ''}`}>
          {isUploading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Parsing with AI...
            </>
          ) : (
            <>
              <Upload size={20} />
              Upload Resume (PDF)
            </>
          )}
          <input
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleResumeUpload}
            disabled={isUploading}
          />
        </label>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <p className="text-slate-400 text-lg">Loading candidates profile...</p>
        </div>
      ) : candidates.length === 0 && !isUploading ? (
        <div className="text-center py-20 bg-slate-900/40 border border-slate-800/80 rounded-3xl backdrop-blur-sm">
          <p className="text-slate-400 text-lg font-semibold">No candidates screened yet</p>
          <p className="text-slate-500 mt-2">Upload PDF resumes to start the screening process</p>
        </div>
      ) : (
        <div className="space-y-8">
          {candidates.map((candidate) => (
            <div key={candidate.id} className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 hover:shadow-xl hover:border-slate-700/85 transition-all duration-300 backdrop-blur-sm">
              <div className="flex flex-col md:flex-row justify-between gap-8">

                {/* Left — Avatar + Info */}
                <div className="flex gap-6 items-start">
                  <div className="w-16 h-16 bg-blue-950/50 text-blue-400 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-blue-900/30">
                    <User size={32} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-white">{candidate.name}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400 text-sm">
                      <span className="flex items-center gap-1"><Mail size={16} />{candidate.email}</span>
                      <span className="flex items-center gap-1"><Phone size={16} />{candidate.phone}</span>
                      <span className="flex items-center gap-1"><Calendar size={16} />Exp: <span className="font-semibold text-slate-200">{candidate.experience}</span></span>
                    </div>
                  </div>
                </div>

                {/* Right — Animated Score Ring */}
                <div className="shrink-0 flex justify-center">
                  <ScoreRing score={candidate.matchPercentage} size={90} />
                </div>
              </div>

              {/* Matched Skills */}
              {candidate.matchedSkills.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-slate-300 text-sm font-semibold mb-2">Matched Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {candidate.matchedSkills.map((skill) => (
                      <span key={skill} className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 text-xs font-semibold px-3 py-1.5 rounded-xl uppercase tracking-wider">
                        ✓ {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Skills */}
              {candidate.missingSkills.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-slate-300 text-sm font-semibold mb-2">Missing Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {candidate.missingSkills.map((skill) => (
                      <span key={skill} className="bg-red-950/40 text-red-400 border border-red-900/30 text-xs font-semibold px-3 py-1.5 rounded-xl uppercase tracking-wider">
                        ✗ {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Strengths & Weaknesses */}
              {(candidate.strengths.length > 0 || candidate.weaknesses.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-800">
                  {candidate.strengths.length > 0 && (
                    <div className="bg-green-950/20 border border-green-900/50 rounded-2xl p-4">
                      <h4 className="text-green-400 text-sm font-bold mb-2.5 flex items-center gap-1.5">
                        <CheckCircle size={16} className="text-green-500" />
                        Key Strengths
                      </h4>
                      <ul className="list-disc list-inside text-green-300 text-xs space-y-1.5">
                        {candidate.strengths.map((s, idx) => <li key={idx} className="leading-relaxed">{s}</li>)}
                      </ul>
                    </div>
                  )}
                  {candidate.weaknesses.length > 0 && (
                    <div className="bg-amber-950/20 border border-amber-900/50 rounded-2xl p-4">
                      <h4 className="text-amber-400 text-sm font-bold mb-2.5 flex items-center gap-1.5">
                        <AlertTriangle size={16} className="text-amber-500" />
                        Areas of Improvement
                      </h4>
                      <ul className="list-disc list-inside text-amber-300 text-xs space-y-1.5">
                        {candidate.weaknesses.map((w, idx) => <li key={idx} className="leading-relaxed">{w}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* AI Summary */}
              {candidate.aiSummary && (
                <div className="mt-4 bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4">
                  <h4 className="text-slate-300 text-sm font-bold mb-2">🤖 AI Screening Summary</h4>
                  <p className="text-slate-400 text-xs leading-relaxed">{candidate.aiSummary}</p>
                </div>
              )}

              {/* Bias Detection */}
              {candidate.biasFlags.length > 0 && (
                <div className="mt-4 bg-red-950/20 border border-red-900/50 rounded-2xl p-4">
                  <h4 className="text-red-400 text-sm font-bold mb-2 flex items-center gap-1.5">
                    <ShieldAlert size={16} className="text-red-500" />
                    Bias Flags Detected
                  </h4>
                  <ul className="list-disc list-inside text-red-300 text-xs space-y-1.5">
                    {candidate.biasFlags.map((f, idx) => <li key={idx} className="leading-relaxed">{f}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}