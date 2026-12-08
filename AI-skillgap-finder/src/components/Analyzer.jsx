import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
const lines = [
    "Fetching real-time job data...",
    "Analyzing your skills...",
    "Generating your assessment...",
];
export const Analyzer = () => {
    return (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto px-6 py-24">
      <div className="glass-strong rounded-3xl p-10">
        <div className="flex items-center gap-3 mb-8">
          <Loader2 className="h-5 w-5 text-primary animate-spin"/>
          <span className="text-sm text-muted-foreground">Working on it</span>
        </div>
        <div className="space-y-6">
          {lines.map((l, i) => (<div key={l} className="space-y-3">
              <div className="text-sm text-foreground/80 animate-pulse-glow" style={{ animationDelay: `${i * 0.3}s` }}>
                {l}
              </div>
              <div className="space-y-2">
                <div className="skeleton h-3 w-full"/>
                <div className="skeleton h-3 w-[85%]"/>
                <div className="skeleton h-3 w-[60%]"/>
              </div>
            </div>))}
        </div>
      </div>
    </motion.div>);
};
