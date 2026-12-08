import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Setup } from "@/components/Setup";
import { Analyzer } from "@/components/Analyzer";
import { GapAnalysis } from "@/components/GapAnalysis";
import { Quiz } from "@/components/Quiz";
import { Scorecard } from "@/components/Scorecard";
import { JobMatches } from "@/components/JobMatches";
import { analyze } from "@/services/api";
import { toast } from "sonner";
import jsPDF from "jspdf";
const stepIndex = { home: 0, setup: 1, analyzing: 2, gap: 3, quiz: 4, score: 5, jobs: 6 };
const Index = () => {
    const [step, setStep] = useState("home");
    const [setupData, setSetupData] = useState({
        skills: ["Python", "Networking"],
        role: "Cybersecurity Analyst",
        location: "Hyderabad",
        level: "Intermediate",
    });
    const [data, setData] = useState(null);
    const [score, setScore] = useState({ correct: 0, total: 0 });
    const [answers, setAnswers] = useState([]);
    const runAnalyze = async (input) => {
        setSetupData(input);
        setStep("analyzing");
        try {
            const res = await analyze(input);
            setData(res);
            if (res.quizError === "rate_limited")
                toast.error("AI is rate limited, please try again shortly.");
            else if (res.quizError === "payment_required")
                toast.error("AI credits exhausted. Add funds in Workspace settings.");
            else if (res.quizError)
                toast.error("Quiz generation failed.");
            if (res.insightsError === "rate_limited")
                toast.error("AI insights rate-limited.");
            else if (res.insightsError === "payment_required")
                toast.error("AI credits exhausted for insights.");
            if (res.jobsError)
                toast.error("Could not load jobs from Adzuna.");
            setStep("gap");
        }
        catch (e) {
            console.error(e);
            toast.error("Something went wrong analyzing your profile.");
            setStep("setup");
        }
    };
    const downloadReport = () => {
        if (!data)
            return;
        const doc = new jsPDF({ unit: "pt", format: "a4" });
        const w = doc.internal.pageSize.getWidth();
        let y = 50;
        const ensure = (need = 30) => { if (y > 780 - need) {
            doc.addPage();
            y = 50;
        } };
        const heading = (t) => { ensure(40); doc.setFontSize(13); doc.setTextColor(0); doc.text(t, 40, y); y += 16; };
        const para = (t) => {
            ensure(20);
            doc.setFontSize(10);
            doc.setTextColor(80);
            const lines = doc.splitTextToSize(t || "—", w - 80);
            lines.forEach((ln) => { ensure(14); doc.text(ln, 40, y); y += 14; });
            y += 6;
        };
        doc.setFontSize(20);
        doc.text("SkillGap Engine — Report", 40, y);
        y += 30;
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Role: ${setupData.role}`, 40, y);
        y += 16;
        doc.text(`Location: ${setupData.location}`, 40, y);
        y += 16;
        doc.text(`Level: ${setupData.level}`, 40, y);
        y += 16;
        doc.text(`Readiness: ${data.readiness}%`, 40, y);
        y += 24;
        heading("Your skills");
        para(setupData.skills.join(", "));
        heading("Matched skills");
        para(data.gap.matched.join(", "));
        heading("Missing skills");
        para(data.gap.missing.join(", "));
        if (data.insights) {
            heading("AI summary");
            para(data.insights.summary);
            heading("Career path");
            para(data.insights.career_path);
            if (data.insights.skill_priorities?.length) {
                heading("Priority skills");
                data.insights.skill_priorities.forEach((sp) => para(`• [${sp.priority.toUpperCase()}] ${sp.skill} — ${sp.reason}`));
            }
            if (data.insights.learning?.length) {
                heading("Learning recommendations");
                data.insights.learning.forEach((l) => para(`• ${l.resource} (${l.provider}, ${l.hours}h) — ${l.skill}`));
            }
        }
        heading("Assessment");
        para(`Score: ${score.correct} / ${score.total} (${score.total ? Math.round((score.correct / score.total) * 100) : 0}%)`);
        if (answers.length) {
            const bySkill = new Map();
            answers.forEach((a) => {
                const cur = bySkill.get(a.skill) || { c: 0, t: 0 };
                cur.t += 1;
                cur.c += a.ok ? 1 : 0;
                bySkill.set(a.skill, cur);
            });
            heading("Per-skill breakdown");
            Array.from(bySkill.entries()).forEach(([skill, v]) => para(`• ${skill}: ${v.c}/${v.t} (${Math.round((v.c / v.t) * 100)}%)`));
        }
        heading("Top job matches");
        data.jobs.slice(0, 8).forEach((j) => para(`${j.match}%  ${j.title} — ${j.company} (${j.location})`));
        doc.save("skillgap-report.pdf");
    };
    return (<div className="min-h-screen">
      <Navbar step={stepIndex[step]}/>
      <AnimatePresence mode="wait">
        {step === "home" && <Hero key="home" onStart={() => setStep("setup")}/>}
        {step === "setup" && <Setup key="setup" initial={setupData} onSubmit={runAnalyze}/>}
        {step === "analyzing" && <Analyzer key="analyzing"/>}
        {step === "gap" && data && (<GapAnalysis key="gap" matched={data.gap.matched} missing={data.gap.missing} readiness={data.readiness} insights={data.insights} onContinue={() => {
                if (!data.quiz?.length) {
                    toast.error("Quiz unavailable, skipping to job matches.");
                    setStep("jobs");
                }
                else {
                    setStep("quiz");
                }
            }}/>)}
        {step === "quiz" && data && (<Quiz key="quiz" questions={data.quiz} onComplete={(correct, qa) => {
                setScore({ correct, total: data.quiz.length });
                setAnswers(qa);
                setStep("score");
            }}/>)}
        {step === "score" && (<Scorecard key="score" total={score.total} correct={score.correct} answers={answers} onContinue={() => setStep("jobs")} onDownload={downloadReport}/>)}
        {step === "jobs" && data && (<JobMatches key="jobs" jobs={data.jobs} onRestart={() => setStep("setup")}/>)}
      </AnimatePresence>
    </div>);
};
export default Index;
