import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Timer, Sparkles } from "lucide-react";
const QUESTION_SECONDS = 30;
const diffStyle = (d) => d === "easy"
    ? "bg-success/15 text-success border-success/30"
    : d === "hard"
        ? "bg-destructive/15 text-destructive border-destructive/40"
        : "bg-warning/15 text-warning border-warning/30";
export const Quiz = ({ questions, onComplete }) => {
    const [idx, setIdx] = useState(0);
    const [chosen, setChosen] = useState(null);
    const [confidence, setConfidence] = useState("medium");
    const [shake, setShake] = useState(false);
    const [showExplain, setShowExplain] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
    const [answers, setAnswers] = useState([]);
    const startedAt = useRef(Date.now());
    const q = questions[idx];
    const progress = ((idx + (chosen ? 1 : 0)) / questions.length) * 100;
    // reset per question
    useEffect(() => {
        setSecondsLeft(QUESTION_SECONDS);
        setConfidence("medium");
        setShowExplain(false);
        setShake(false);
        setChosen(null);
        startedAt.current = Date.now();
    }, [idx]);
    // timer
    useEffect(() => {
        if (chosen)
            return;
        if (secondsLeft <= 0) {
            setChosen("__timeout__");
            return;
        }
        const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [secondsLeft, chosen]);
    // commit answer
    useEffect(() => {
        if (!chosen)
            return;
        const ok = chosen === q.answer;
        if (!ok)
            setShake(true);
        setShowExplain(true);
        const timeMs = Date.now() - startedAt.current;
        const next = {
            question: q.question,
            chosen: chosen === "__timeout__" ? "(no answer — timed out)" : chosen,
            correct: q.answer,
            ok,
            skill: q.skill,
            difficulty: q.difficulty,
            confidence,
            timeMs,
            explanation: q.explanation,
        };
        const t = setTimeout(() => {
            const updated = [...answers, next];
            setAnswers(updated);
            if (idx + 1 >= questions.length) {
                onComplete(updated.filter((a) => a.ok).length, updated);
            }
            else {
                setIdx(idx + 1);
            }
        }, 2200);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chosen]);
    if (!q)
        return null;
    const timePct = (secondsLeft / QUESTION_SECONDS) * 100;
    return (<div className="max-w-3xl mx-auto px-6 py-12">
      <div className="mb-6">
        <div className="flex justify-between items-center text-xs text-muted-foreground mb-2">
          <span>Question {idx + 1} of {questions.length}</span>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-md border text-[10px] uppercase tracking-wide ${diffStyle(q.difficulty)}`}>
              {q.difficulty}
            </span>
            <span className="opacity-70">· {q.skill}</span>
          </div>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div className="h-full" style={{ background: "var(--gradient-primary)" }} initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }}/>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }} className={`glass-strong rounded-3xl p-8 ${shake ? "animate-shake" : ""}`}>
          {/* timer */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Timer className="h-3.5 w-3.5"/>
              <span>{secondsLeft}s</span>
            </div>
            <div className="flex-1 mx-4 h-1 bg-white/5 rounded-full overflow-hidden">
              <div className={`h-full transition-all duration-1000 ease-linear ${timePct > 50 ? "bg-success" : timePct > 20 ? "bg-warning" : "bg-destructive"}`} style={{ width: `${timePct}%` }}/>
            </div>
          </div>

          <h3 className="text-xl font-medium leading-snug mb-6">{q.question}</h3>

          {/* confidence selector */}
          {!chosen && (<div className="mb-5">
              <div className="text-xs text-muted-foreground mb-2">How confident are you?</div>
              <div className="grid grid-cols-3 gap-2">
                {["low", "medium", "high"].map((c) => (<button key={c} onClick={() => setConfidence(c)} className={`px-3 py-2 rounded-xl border text-xs capitalize transition-all ${confidence === c
                    ? "bg-primary/15 border-primary/40 text-foreground"
                    : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"}`}>
                    {c}
                  </button>))}
              </div>
            </div>)}

          <div className="space-y-2.5">
            {q.options.map((opt) => {
            const isChosen = chosen === opt;
            const isCorrect = chosen && opt === q.answer;
            const isWrong = isChosen && opt !== q.answer;
            return (<button key={opt} disabled={!!chosen} onClick={() => setChosen(opt)} className={`w-full text-left px-5 py-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${isCorrect
                    ? "bg-success/15 border-success/50 text-foreground glow-ring"
                    : isWrong
                        ? "bg-destructive/15 border-destructive/60 text-foreground"
                        : chosen && opt === q.answer
                            ? "bg-success/10 border-success/40"
                            : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"}`}>
                  <span className="text-sm">{opt}</span>
                  {isCorrect && <Check className="h-4 w-4 text-success"/>}
                  {isWrong && <X className="h-4 w-4 text-destructive"/>}
                </button>);
        })}
          </div>

          <AnimatePresence>
            {showExplain && q.explanation && (<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-muted-foreground flex gap-3">
                <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5"/>
                <div>
                  <div className="text-foreground font-medium mb-1">Why</div>
                  {q.explanation}
                </div>
              </motion.div>)}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>);
};
