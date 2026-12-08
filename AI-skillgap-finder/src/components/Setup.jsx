import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, X, ArrowRight, MapPin, Briefcase, GraduationCap } from "lucide-react";
const ROLES = [
    "Cybersecurity Analyst",
    "Data Analyst",
    "Data Scientist",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "DevOps Engineer",
    "Cloud Engineer",
    "Machine Learning Engineer",
    "Product Manager",
];
const SKILL_SUGGESTIONS = [
    "Python", "JavaScript", "TypeScript", "React", "Node.js", "SQL", "AWS",
    "Docker", "Kubernetes", "Linux", "Networking", "Machine Learning", "TensorFlow",
    "Pandas", "Tableau", "Power BI", "Git", "REST APIs", "MongoDB", "PostgreSQL",
    "Wireshark", "SIEM", "Penetration Testing", "Excel", "Statistics", "Tailwind",
];
export const Setup = ({ initial, onSubmit }) => {
    const [skills, setSkills] = useState(initial.skills);
    const [role, setRole] = useState(initial.role || ROLES[0]);
    const [location, setLocation] = useState(initial.location);
    const [level, setLevel] = useState(initial.level);
    const [input, setInput] = useState("");
    const filtered = SKILL_SUGGESTIONS.filter((s) => s.toLowerCase().startsWith(input.toLowerCase()) && !skills.includes(s) && input.length > 0).slice(0, 5);
    const addSkill = (s) => {
        const v = s.trim();
        if (!v || skills.includes(v))
            return;
        setSkills([...skills, v]);
        setInput("");
    };
    const onKey = (e) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addSkill(input);
        }
        else if (e.key === "Backspace" && !input && skills.length) {
            setSkills(skills.slice(0, -1));
        }
    };
    const submit = () => {
        if (!skills.length || !role)
            return;
        onSubmit({ skills, role, location: location || "Hyderabad", level });
    };
    return (<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="max-w-3xl mx-auto px-6 py-16">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-semibold tracking-tight">Tell us about you</h2>
        <p className="text-muted-foreground mt-2">We'll analyze your fit against real-time job market data.</p>
      </div>

      <div className="glass-strong rounded-3xl p-8 space-y-8">
        {/* Skills */}
        <div>
          <label className="text-sm font-medium mb-2 flex items-center gap-2">
            Your skills <span className="text-xs text-muted-foreground font-normal">(press Enter to add)</span>
          </label>
          <div className="relative">
            <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-input/60 border border-white/10 min-h-[3.25rem]">
              {skills.map((s) => (<span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-primary/15 border border-primary/30 text-sm">
                  {s}
                  <button onClick={() => setSkills(skills.filter((x) => x !== s))} className="opacity-60 hover:opacity-100">
                    <X className="h-3 w-3"/>
                  </button>
                </span>))}
              <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} placeholder={skills.length ? "" : "Type a skill..."} className="flex-1 min-w-[120px] bg-transparent outline-none text-sm"/>
            </div>
            {filtered.length > 0 && (<div className="absolute z-10 left-0 right-0 mt-2 glass-strong rounded-xl overflow-hidden">
                {filtered.map((s) => (<button key={s} onClick={() => addSkill(s)} className="w-full text-left px-4 py-2 text-sm hover:bg-white/5 flex items-center justify-between">
                    {s} <Plus className="h-3.5 w-3.5 opacity-60"/>
                  </button>))}
              </div>)}
          </div>
        </div>

        {/* Level */}
        <div>
          <label className="text-sm font-medium mb-2 flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-muted-foreground"/> Experience level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {["Beginner", "Intermediate", "Advanced"].map((l) => (<button key={l} onClick={() => setLevel(l)} className={`px-4 py-2.5 rounded-xl border text-sm transition-all ${level === l
                ? "bg-primary/15 border-primary/40 text-foreground"
                : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"}`}>
                {l}
              </button>))}
          </div>
        </div>

        {/* Role */}
        <div>
          <label className="text-sm font-medium mb-2 flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-muted-foreground"/> Target role
          </label>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-input/60 border border-white/10 outline-none focus:border-primary/50 text-sm">
            {ROLES.map((r) => <option key={r} value={r} className="bg-card">{r}</option>)}
          </select>
        </div>

        {/* Location */}
        <div>
          <label className="text-sm font-medium mb-2 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground"/> Location
          </label>
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Hyderabad" className="w-full px-4 py-3 rounded-xl bg-input/60 border border-white/10 outline-none focus:border-primary/50 text-sm"/>
        </div>

        <button onClick={submit} disabled={!skills.length} className="btn-primary w-full inline-flex items-center justify-center gap-2">
          Analyze my profile <ArrowRight className="h-4 w-4"/>
        </button>
      </div>
    </motion.div>);
};
