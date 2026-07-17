import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('resume') as File;
    const jobId = formData.get('jobId') as string;

    if (!file || !jobId) {
      return NextResponse.json({ error: "No file or Job ID provided" }, { status: 400 });
    }

    // Forward to FastAPI
    const apiFormData = new FormData();
    apiFormData.append('file', file);

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/resumes/upload?job_id=${jobId}`, {
      method: 'POST',
      body: apiFormData
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `Backend error: ${errorText}` }, { status: response.status });
    }

    const data = await response.json();
    
    // Fetch job details to compute missing skills accurately
    const jobResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/jobs/`);
    let missingSkills: string[] = [];
    let requiredSkills: string[] = [];
    if (jobResponse.ok) {
      const jobs = await jobResponse.json();
      const job = jobs.find((j: any) => j.id === parseInt(jobId));
      if (job && job.required_skills) {
        requiredSkills = job.required_skills;
        const candidateSkillsLower = (data.skills || []).map((s: string) => s.toLowerCase());
        missingSkills = job.required_skills.filter((s: string) => !candidateSkillsLower.includes(s.toLowerCase()));
      }
    }

    return NextResponse.json({
      success: true,
      analysis: {
        name: data.candidate_name,
        email: data.candidate_email,
        phone: data.candidate_phone,
        match_percentage: Math.round(data.match_score),
        experience: data.experience_years !== undefined ? `${data.experience_years} years` : "Not specified",
        matched_skills: data.skills || [],
        missing_skills: missingSkills,
        total_skills: requiredSkills.length
      }
    });

  } catch (error: any) {
    console.error("Upload proxy error:", error);
    return NextResponse.json({ error: `Upload proxy error: ${error.message}` }, { status: 500 });
  }
}