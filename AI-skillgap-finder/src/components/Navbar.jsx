import { Brain } from "lucide-react";
export const Navbar = ({ step }) => {
    const steps = ["Setup", "Analyze", "Gap", "Quiz", "Score", "Jobs"];
    return (<header className="sticky top-0 z-40 backdrop-blur-xl bg-background/60 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
            <Brain className="h-5 w-5 text-primary-foreground"/>
          </div>
          <div>
            <div className="font-semibold tracking-tight">SkillGap Engine</div>
            <div className="text-[10px] text-muted-foreground -mt-0.5">AI-powered career intelligence</div>
          </div>
        </div>
        {step > 0 && (<div className="hidden md:flex items-center gap-1.5">
            {steps.map((s, i) => {
                const active = i + 1 === step;
                const done = i + 1 < step;
                return (<div key={s} className="flex items-center gap-1.5">
                  <div className={`h-1.5 rounded-full transition-all ${active ? "w-8 bg-primary" : done ? "w-5 bg-primary/60" : "w-5 bg-white/10"}`}/>
                </div>);
            })}
          </div>)}
      </div>
    </header>);
};
