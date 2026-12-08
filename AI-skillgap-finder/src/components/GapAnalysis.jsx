import { motion } from "framer-motion";
import { Check, AlertTriangle, ArrowRight, Sparkles, GraduationCap, TrendingUp, BookOpen } from "lucide-react";
const priorityStyle = (p) => p === "high"
    ? "bg-destructive/15 text-destructive border-destructive/40"
    : p === "medium"
        ? "bg-warning/15 text-warning border-warning/30"
        : "bg-success/15 text-success border-success/30";
export const GapAnalysis = ({ matched, missing, readiness, insights, onContinue }) => {
    return (<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="max-w-6xl mx-auto px-6 py-12">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-semibold tracking-tight">Your skill gap</h2>
        <p className="text-muted-foreground mt-2">
          Readiness score: <span className="text-foreground font-medium">{readiness}%</span> against the industry baseline.
        </p>
      </div>

      {/* Readiness gauge + AI summary */}
      <div className="grid md:grid-cols-3 gap-5 mb-6">
        <div className="glass-strong rounded-3xl p-6 flex flex-col items-center text-center">
          <div className="relative w-32 h-32 mb-3">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" stroke="hsl(var(--muted))" strokeWidth="8" fill="none"/>
              <motion.circle cx="50" cy="50" r="42" stroke="url(#readGrad)" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={2 * Math.PI * 42} initial={{ strokeDashoffset: 2 * Math.PI * 42 }} animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - readiness / 100) }} transition={{ duration: 1.2, ease: "easeOut" }}/>
              <defs>
                <linearGradient id="readGrad" x1="0" x2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))"/>
                  <stop offset="100%" stopColor="hsl(var(--primary-glow))"/>
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-3xl font-semibold">{readiness}%</div>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">Job readiness</div>
        </div>

        <div className="glass-strong rounded-3xl p-6 md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-primary"/>
            <h3 className="font-medium">AI summary</h3>
          </div>
          {insights ? (<>
              <p className="text-sm text-muted-foreground leading-relaxed">{insights.summary}</p>
              {insights.career_path && (<div className="mt-4 inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-foreground">
                  <TrendingUp className="h-3.5 w-3.5 text-primary"/>
                  {insights.career_path}
                </div>)}
            </>) : (<p className="text-sm text-muted-foreground">AI insights unavailable right now — your gap analysis is still ready.</p>)}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="glass-strong rounded-3xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-medium flex items-center gap-2">
              <Check className="h-4 w-4 text-success"/> Matched
            </h3>
            <span className="text-xs text-muted-foreground">{matched.length} skills</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {matched.length === 0 && <span className="text-sm text-muted-foreground">No overlap yet — let's build from here.</span>}
            {matched.map((s) => (<span key={s} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 border border-success/30 text-sm text-success">
                <Check className="h-3 w-3"/> {s}
              </span>))}
          </div>
        </div>

        <div className="glass-strong rounded-3xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning"/> Missing
            </h3>
            <span className="text-xs text-muted-foreground">{missing.length} skills</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {missing.length === 0 && <span className="text-sm text-muted-foreground">You're fully covered!</span>}
            {missing.map((s) => (<span key={s} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-warning/10 border border-warning/30 text-sm text-warning">
                <AlertTriangle className="h-3 w-3"/> {s}
              </span>))}
          </div>
        </div>
      </div>

      {insights && insights.skill_priorities?.length > 0 && (<div className="glass-strong rounded-3xl p-6 mt-5">
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="h-4 w-4 text-primary"/>
            <h3 className="font-medium">Priority skills to build</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {insights.skill_priorities.map((sp) => (<div key={sp.skill} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-medium text-sm">{sp.skill}</div>
                  <span className={`px-2 py-0.5 rounded-md border text-[10px] uppercase tracking-wide ${priorityStyle(sp.priority)}`}>
                    {sp.priority}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{sp.reason}</p>
              </div>))}
          </div>
        </div>)}

      {insights && insights.learning?.length > 0 && (<div className="glass-strong rounded-3xl p-6 mt-5">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-4 w-4 text-primary"/>
            <h3 className="font-medium">Learning recommendations</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {insights.learning.map((l, i) => (<div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{l.resource}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {l.provider} · {l.skill}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground shrink-0">{l.hours}h</div>
              </div>))}
          </div>
        </div>)}

      <div className="mt-10 flex justify-center">
        <button onClick={onContinue} className="btn-primary inline-flex items-center gap-2">
          Start assessment <ArrowRight className="h-4 w-4"/>
        </button>
      </div>
    </motion.div>);
};
