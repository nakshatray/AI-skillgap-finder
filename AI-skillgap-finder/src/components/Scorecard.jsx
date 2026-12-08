import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Target, Zap, ArrowRight, Download, Gauge, TrendingUp } from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, } from "recharts";
function useCountUp(target, durationMs = 1100) {
    const [v, setV] = useState(0);
    useEffect(() => {
        const start = performance.now();
        let raf = 0;
        const tick = (now) => {
            const p = Math.min(1, (now - start) / durationMs);
            const eased = 1 - Math.pow(1 - p, 3);
            setV(Math.round(target * eased));
            if (p < 1)
                raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, durationMs]);
    return v;
}
export const Scorecard = ({ total, correct, answers, onContinue, onDownload }) => {
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const verdict = pct >= 80 ? "Excellent" : pct >= 60 ? "Solid" : pct >= 40 ? "Developing" : "Foundational";
    const animatedPct = useCountUp(pct);
    // Per-skill breakdown
    const bySkill = new Map();
    answers.forEach((a) => {
        const cur = bySkill.get(a.skill) || { skill: a.skill, total: 0, correct: 0, ms: 0 };
        cur.total += 1;
        cur.correct += a.ok ? 1 : 0;
        cur.ms += a.timeMs;
        bySkill.set(a.skill, cur);
    });
    const skillRows = Array.from(bySkill.values());
    const radarData = skillRows.map((s) => ({
        skill: s.skill.length > 14 ? s.skill.slice(0, 12) + "…" : s.skill,
        score: Math.round((s.correct / s.total) * 100),
    }));
    // Speed (avg seconds/question)
    const avgMs = answers.length ? answers.reduce((acc, a) => acc + a.timeMs, 0) / answers.length : 0;
    const avgSec = (avgMs / 1000).toFixed(1);
    // Confidence vs correctness (calibration)
    const wrongHighConf = answers.filter((a) => !a.ok && a.confidence === "high").length;
    return (<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-5xl mx-auto px-6 py-12">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-semibold tracking-tight">Your assessment</h2>
        <p className="text-muted-foreground mt-2">{verdict} performance — here's a breakdown.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-8">
        <div className="glass-strong rounded-3xl p-7 md:row-span-1 md:col-span-1 flex flex-col items-center text-center">
          <div className="relative w-32 h-32 mb-4">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" stroke="hsl(var(--muted))" strokeWidth="8" fill="none"/>
              <motion.circle cx="50" cy="50" r="42" stroke="url(#scoreGrad)" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={2 * Math.PI * 42} initial={{ strokeDashoffset: 2 * Math.PI * 42 }} animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - pct / 100) }} transition={{ duration: 1.2, ease: "easeOut" }}/>
              <defs>
                <linearGradient id="scoreGrad" x1="0" x2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))"/>
                  <stop offset="100%" stopColor="hsl(var(--primary-glow))"/>
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-3xl font-semibold">{animatedPct}%</div>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">Overall score</div>
        </div>

        <div className="glass-strong rounded-3xl p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Correct</span>
            <Trophy className="h-4 w-4 text-warning"/>
          </div>
          <div className="text-3xl font-semibold mt-3">{correct} <span className="text-base text-muted-foreground font-normal">/ {total}</span></div>
          <div className="mt-4 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div className="h-full bg-success" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.2 }}/>
          </div>
        </div>

        <div className="glass-strong rounded-3xl p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Avg speed</span>
            <Gauge className="h-4 w-4 text-primary"/>
          </div>
          <div className="text-3xl font-semibold mt-3">{avgSec}<span className="text-base text-muted-foreground font-normal">s</span></div>
          <div className="text-xs text-muted-foreground mt-2">per question</div>
        </div>
      </div>

      {radarData.length >= 3 && (<div className="glass-strong rounded-3xl p-6 mb-5">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-primary"/>
            <h3 className="font-medium">Skill profile</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="75%">
                <PolarGrid stroke="hsl(var(--border))"/>
                <PolarAngleAxis dataKey="skill" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}/>
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} stroke="hsl(var(--border))"/>
                <Radar name="Score" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.35}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>)}

      {skillRows.length > 0 && (<div className="glass-strong rounded-3xl p-6 mb-5">
          <h3 className="font-medium mb-4">Per-skill performance</h3>
          <div className="space-y-3">
            {skillRows.map((s) => {
                const sp = Math.round((s.correct / s.total) * 100);
                return (<div key={s.skill}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-foreground">{s.skill}</span>
                    <span className="text-muted-foreground">{s.correct}/{s.total} · {sp}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div className="h-full" style={{ background: "var(--gradient-primary)" }} initial={{ width: 0 }} animate={{ width: `${sp}%` }} transition={{ duration: 0.9, ease: "easeOut" }}/>
                  </div>
                </div>);
            })}
          </div>
        </div>)}

      <div className="glass-strong rounded-3xl p-6 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="h-4 w-4 text-primary"/>
          <h3 className="font-medium">Improvement suggestions</h3>
        </div>
        <ul className="text-sm text-muted-foreground space-y-1.5 list-disc pl-5">
          {skillRows
            .filter((s) => s.correct / s.total < 0.6)
            .slice(0, 3)
            .map((s) => (<li key={s.skill}>Strengthen <span className="text-foreground">{s.skill}</span> — review fundamentals and try practice problems.</li>))}
          {wrongHighConf > 0 && (<li>You answered {wrongHighConf} question(s) wrong with high confidence — calibrate by revisiting concepts you "know".</li>)}
          {parseFloat(avgSec) > 20 && <li>Average response time is high — practice quick recall drills.</li>}
          {skillRows.every((s) => s.correct / s.total >= 0.8) && (<li>Strong across the board — focus next on missing job-required skills.</li>)}
        </ul>
      </div>

      <div className="glass-strong rounded-3xl p-7 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-primary/15 border border-primary/30">
            <Zap className="h-5 w-5 text-primary"/>
          </div>
          <div className="flex-1">
            <div className="font-medium">Ready for the matches</div>
            <div className="text-sm text-muted-foreground">We'll rank live job postings by how well they fit your profile.</div>
          </div>
          <button onClick={onDownload} className="btn-ghost inline-flex items-center gap-2">
            <Download className="h-4 w-4"/> Report
          </button>
          <button onClick={onContinue} className="btn-primary inline-flex items-center gap-2">
            See jobs <ArrowRight className="h-4 w-4"/>
          </button>
      </div>
    </motion.div>);
};
