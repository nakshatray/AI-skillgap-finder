import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Curated baseline industry skills per role (used as fallback / blending source)
const ROLE_SKILLS: Record<string, string[]> = {
  "Cybersecurity Analyst": [
    "Networking", "Linux", "SIEM", "Python", "Wireshark", "Incident Response",
    "Penetration Testing", "Cryptography", "Risk Assessment", "Firewalls",
  ],
  "Data Analyst": [
    "SQL", "Excel", "Python", "Tableau", "Power BI", "Statistics",
    "Data Visualization", "Pandas", "ETL", "A/B Testing",
  ],
  "Data Scientist": [
    "Python", "SQL", "Machine Learning", "Statistics", "Pandas", "NumPy",
    "Scikit-learn", "TensorFlow", "Data Visualization", "Deep Learning",
  ],
  "Frontend Developer": [
    "JavaScript", "TypeScript", "React", "HTML", "CSS", "Tailwind",
    "Git", "REST APIs", "Webpack", "Testing",
  ],
  "Backend Developer": [
    "Node.js", "Python", "SQL", "REST APIs", "Docker", "AWS",
    "Microservices", "Git", "Redis", "PostgreSQL",
  ],
  "Full Stack Developer": [
    "JavaScript", "TypeScript", "React", "Node.js", "SQL", "Git",
    "REST APIs", "Docker", "AWS", "MongoDB",
  ],
  "DevOps Engineer": [
    "Docker", "Kubernetes", "AWS", "Linux", "CI/CD", "Terraform",
    "Python", "Bash", "Monitoring", "Git",
  ],
  "Cloud Engineer": [
    "AWS", "Azure", "GCP", "Terraform", "Docker", "Kubernetes",
    "Linux", "Python", "Networking", "CI/CD",
  ],
  "Machine Learning Engineer": [
    "Python", "TensorFlow", "PyTorch", "ML Ops", "Docker", "SQL",
    "Scikit-learn", "AWS", "Mathematics", "Deep Learning",
  ],
  "Product Manager": [
    "Roadmapping", "User Research", "Agile", "SQL", "Analytics",
    "Communication", "Wireframing", "A/B Testing", "Strategy", "Stakeholder Management",
  ],
};

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function fetchAdzunaJobs(role: string, location: string) {
  const APP_ID = Deno.env.get("ADZUNA_APP_ID");
  const API_KEY = Deno.env.get("ADZUNA_API_KEY");
  if (!APP_ID || !API_KEY) throw new Error("Adzuna credentials missing");

  const url = new URL("https://api.adzuna.com/v1/api/jobs/in/search/1");
  url.searchParams.set("app_id", APP_ID);
  url.searchParams.set("app_key", API_KEY);
  url.searchParams.set("results_per_page", "20");
  url.searchParams.set("what", role);
  url.searchParams.set("where", location);
  url.searchParams.set("content-type", "application/json");

  const res = await fetch(url.toString());
  if (!res.ok) {
    const t = await res.text();
    console.error("Adzuna error", res.status, t);
    throw new Error(`Adzuna ${res.status}`);
  }
  const data = await res.json();
  return (data.results || []).map((j: any) => ({
    id: j.id,
    title: j.title,
    company: j.company?.display_name ?? "Unknown",
    location: j.location?.display_name ?? location,
    description: (j.description ?? "").slice(0, 600),
    url: j.redirect_url,
    salary_min: j.salary_min,
    salary_max: j.salary_max,
    created: j.created,
    category: j.category?.label,
  }));
}

function computeMatch(userSkills: string[], industrySkills: string[]) {
  const u = new Set(userSkills.map(normalize));
  const matched: string[] = [];
  const missing: string[] = [];
  for (const s of industrySkills) {
    if (u.has(normalize(s))) matched.push(s);
    else missing.push(s);
  }
  return { matched, missing };
}

function jobMatchPercent(userSkills: string[], job: any, industrySkills: string[]) {
  const text = `${job.title} ${job.description}`.toLowerCase();
  const pool = industrySkills.length ? industrySkills : userSkills;
  if (!pool.length) return 0;
  const hitsIndustry = pool.filter((s) => text.includes(s.toLowerCase())).length;
  const hitsUser = userSkills.filter((s) => text.includes(s.toLowerCase())).length;
  const base = (hitsIndustry / pool.length) * 60 + (userSkills.length ? (hitsUser / userSkills.length) * 40 : 0);
  return Math.min(100, Math.round(base + Math.random() * 8));
}

async function generateQuiz(
  role: string,
  userSkills: string[],
  missingSkills: string[],
  level: string,
) {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

  const seed = Math.floor(Math.random() * 1_000_000);
  const focus = [...missingSkills.slice(0, 4), ...userSkills.slice(0, 3)];

  const systemPrompt = `You are an expert technical interviewer creating multiple-choice assessment questions. Output ONLY via the provided tool. Questions must be unique each call (use the seed for variation), non-trivial, and cover a mix of difficulties (easy, medium, hard).`;

  const userPrompt = `Generate exactly 5 multiple-choice questions for the role "${role}" at ${level} level.
Focus areas (cover these): ${focus.join(", ")}.
Variation seed: ${seed} (produce DIFFERENT questions than any prior call).
Each question must have 4 options and exactly one correct answer string that matches one option verbatim.
Each question must include a 1-2 sentence "explanation" of why the answer is correct.`;

  const tool = {
    type: "function",
    function: {
      name: "submit_quiz",
      description: "Submit 5 unique MCQs",
      parameters: {
        type: "object",
        properties: {
          questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 },
                answer: { type: "string" },
                skill: { type: "string" },
                difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
                explanation: { type: "string" },
              },
              required: ["question", "options", "answer", "skill", "difficulty", "explanation"],
              additionalProperties: false,
            },
            minItems: 5,
            maxItems: 5,
          },
        },
        required: ["questions"],
        additionalProperties: false,
      },
    },
  };

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      tools: [tool],
      tool_choice: { type: "function", function: { name: "submit_quiz" } },
    }),
  });

  if (!res.ok) {
    const t = await res.text();
    console.error("AI gateway error", res.status, t);
    throw new Error(`ai_gateway_${res.status}`);
  }
  const data = await res.json();
  const call = data.choices?.[0]?.message?.tool_calls?.[0];
  if (!call) throw new Error("No tool call returned");
  const args = JSON.parse(call.function.arguments);
  const questions = (args.questions || []).map((q: any) => ({
    ...q,
    options: shuffle(q.options),
  }));
  return questions;
}

async function generateInsights(
  role: string,
  level: string,
  userSkills: string[],
  matched: string[],
  missing: string[],
) {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

  const tool = {
    type: "function",
    function: {
      name: "submit_insights",
      description: "Return career insights, weighted skill gaps, and learning resources.",
      parameters: {
        type: "object",
        properties: {
          summary: { type: "string", description: "2-3 sentence AI overview of the candidate's standing." },
          strengths: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 5 },
          weaknesses: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 5 },
          career_path: { type: "string", description: "One concrete next-role suggestion with a timeframe." },
          skill_priorities: {
            type: "array",
            minItems: 3,
            maxItems: 8,
            items: {
              type: "object",
              properties: {
                skill: { type: "string" },
                priority: { type: "string", enum: ["high", "medium", "low"] },
                reason: { type: "string" },
              },
              required: ["skill", "priority", "reason"],
              additionalProperties: false,
            },
          },
          learning: {
            type: "array",
            minItems: 3,
            maxItems: 6,
            items: {
              type: "object",
              properties: {
                skill: { type: "string" },
                resource: { type: "string", description: "Course or resource name." },
                provider: { type: "string", description: "Platform / publisher." },
                hours: { type: "number" },
              },
              required: ["skill", "resource", "provider", "hours"],
              additionalProperties: false,
            },
          },
        },
        required: ["summary", "strengths", "weaknesses", "career_path", "skill_priorities", "learning"],
        additionalProperties: false,
      },
    },
  };

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [
        {
          role: "system",
          content:
            "You are a senior career coach for tech roles. Be concrete and honest. Only respond via the provided tool.",
        },
        {
          role: "user",
          content: `Role: ${role} (${level} level)\nUser skills: ${userSkills.join(", ") || "none"}\nMatched vs industry: ${matched.join(", ") || "none"}\nMissing vs industry: ${missing.join(", ") || "none"}\n\nProduce insights tailored to this candidate. Skill priorities should focus mainly on missing skills. Learning resources should map to missing skills.`,
        },
      ],
      tools: [tool],
      tool_choice: { type: "function", function: { name: "submit_insights" } },
    }),
  });

  if (!res.ok) {
    const t = await res.text();
    console.error("Insights AI error", res.status, t);
    throw new Error(`ai_gateway_${res.status}`);
  }
  const data = await res.json();
  const call = data.choices?.[0]?.message?.tool_calls?.[0];
  if (!call) throw new Error("No insights tool call returned");
  return JSON.parse(call.function.arguments);
}

function jobMatchDetails(userSkills: string[], job: any, industrySkills: string[]) {
  const text = `${job.title} ${job.description}`.toLowerCase();
  const pool = Array.from(new Set([...industrySkills, ...userSkills]));
  const matched: string[] = [];
  const missing: string[] = [];
  for (const s of pool) {
    if (text.includes(s.toLowerCase())) matched.push(s);
  }
  for (const s of industrySkills) {
    if (!text.includes(s.toLowerCase())) missing.push(s);
  }
  const matchedUser = matched.filter((s) => userSkills.map(normalize).includes(normalize(s)));
  return { matched_skills: matched.slice(0, 8), missing_skills: missing.slice(0, 6), matched_user: matchedUser };
}

function readinessScore(matchedCount: number, totalIndustry: number, level: string) {
  if (!totalIndustry) return 0;
  const base = (matchedCount / totalIndustry) * 100;
  const bump = level === "Advanced" ? 8 : level === "Intermediate" ? 4 : 0;
  return Math.max(0, Math.min(100, Math.round(base * 0.92 + bump)));
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const skills: string[] = Array.isArray(body.skills) ? body.skills.filter(Boolean) : [];
    const role: string = (body.role || "").toString().trim();
    const location: string = (body.location || "Hyderabad").toString().trim();
    const level: string = (body.level || "Intermediate").toString();

    if (!role || skills.length === 0) {
      return new Response(JSON.stringify({ error: "skills and role are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const industry_skills = ROLE_SKILLS[role] ?? ROLE_SKILLS["Full Stack Developer"];
    const gap = computeMatch(skills, industry_skills);
    const readiness = readinessScore(gap.matched.length, industry_skills.length, level);

    let jobs: any[] = [];
    let jobsError: string | null = null;
    try {
      jobs = await fetchAdzunaJobs(role, location);
    } catch (e) {
      jobsError = e instanceof Error ? e.message : "jobs_failed";
    }
    jobs = jobs
      .map((j) => ({
        ...j,
        match: jobMatchPercent(skills, j, industry_skills),
        ...jobMatchDetails(skills, j, industry_skills),
      }))
      .sort((a, b) => b.match - a.match);

    let quiz: any[] = [];
    let quizError: string | null = null;
    try {
      quiz = await generateQuiz(role, skills, gap.missing, level);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "quiz_failed";
      quizError = msg;
      if (msg.includes("429")) quizError = "rate_limited";
      if (msg.includes("402")) quizError = "payment_required";
    }

    let insights: any = null;
    let insightsError: string | null = null;
    try {
      insights = await generateInsights(role, level, skills, gap.matched, gap.missing);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "insights_failed";
      insightsError = msg;
      if (msg.includes("429")) insightsError = "rate_limited";
      if (msg.includes("402")) insightsError = "payment_required";
    }

    return new Response(
      JSON.stringify({ industry_skills, gap, readiness, jobs, quiz, insights, jobsError, quizError, insightsError }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
