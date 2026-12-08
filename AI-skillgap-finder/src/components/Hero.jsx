import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Target, BarChart3 } from "lucide-react";
export const Hero = ({ onStart }) => {
    return (<section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-glow)" }}/>
      <div className="max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-muted-foreground mb-8">
          <Sparkles className="h-3.5 w-3.5 text-primary"/>
          Powered by real-time job market data
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.05]">
          Identify Your Skill Gaps
          <br />
          <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-primary)" }}>
            with Real Industry Data
          </span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
          Compare your skills against live job postings, take an AI-generated assessment, and discover roles that fit you best — all in one seamless flow.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="mt-10 flex items-center justify-center gap-3">
          <button onClick={onStart} className="btn-primary inline-flex items-center gap-2 text-base">
            Get Started <ArrowRight className="h-4 w-4"/>
          </button>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }} className="mt-20 grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {[
            { icon: Target, title: "Pinpoint gaps", desc: "Match your skills to industry requirements." },
            { icon: Sparkles, title: "Adaptive quiz", desc: "Fresh AI-generated questions every session." },
            { icon: BarChart3, title: "Real jobs", desc: "Live postings ranked by your match score." },
        ].map((f) => (<div key={f.title} className="glass rounded-2xl p-6 text-left">
              <f.icon className="h-5 w-5 text-primary mb-3"/>
              <div className="font-medium">{f.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{f.desc}</div>
            </div>))}
        </motion.div>
      </div>
    </section>);
};
