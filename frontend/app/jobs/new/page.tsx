'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewJobPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    location: "",
    experience: "",
    skills: "",
    description: ""
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.location || !formData.experience || !formData.skills || !formData.description) {
      alert("Please fill all fields");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/jobs/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error("Failed to post job to server");
      }

      const data = await response.json();
      alert(`✅ Job Posted Successfully!\n\n${data.title}`);
      router.push('/jobs');
    } catch (err: any) {
      console.error(err);
      alert(`Error posting job: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-12 text-slate-100">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-4xl font-extrabold text-white mb-10 text-center">Post New Job</h1>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-10 shadow-xl backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-slate-200 font-semibold mb-2 text-lg">Job Title</label>
                <input
                  type="text"
                  className="w-full p-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-white placeholder:text-slate-600 outline-none transition-all"
                  placeholder="Senior Full Stack Developer"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-slate-200 font-semibold mb-2 text-lg">Location</label>
                <input
                  type="text"
                  className="w-full p-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-white placeholder:text-slate-600 outline-none transition-all"
                  placeholder="Bangalore / Remote"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-slate-200 font-semibold mb-2 text-lg">Experience Required</label>
                <select
                  className="w-full p-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-white outline-none transition-all"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  required
                >
                  <option value="" className="bg-slate-950">Select Experience Range</option>
                  <option value="0-2" className="bg-slate-950">0-2 years</option>
                  <option value="2-5" className="bg-slate-950">2-5 years</option>
                  <option value="5-10" className="bg-slate-950">5-10 years</option>
                  <option value="10+" className="bg-slate-950">10+ years</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-200 font-semibold mb-2 text-lg">Required Skills (Comma separated)</label>
                <input
                  type="text"
                  className="w-full p-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-white placeholder:text-slate-600 outline-none transition-all"
                  placeholder="react, python, docker, aws"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-200 font-semibold mb-2 text-lg">Job Description</label>
              <textarea
                rows={6}
                className="w-full p-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-white placeholder:text-slate-600 outline-none transition-all text-sm"
                placeholder="Describe the role, responsibilities, and requirements. This text will be used by our AI to match resumes semantically."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-4 rounded-2xl font-semibold text-xl transition-colors shadow-lg shadow-blue-500/20 hover:scale-[1.01] transition-transform duration-200"
            >
              {submitting ? "Posting Job..." : "Post Job Opening"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}