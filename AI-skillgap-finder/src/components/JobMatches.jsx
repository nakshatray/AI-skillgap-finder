import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, MapPin, ExternalLink, ChevronDown, Briefcase, Inbox, RotateCcw, Bookmark, BookmarkCheck, Crown, Check, AlertTriangle } from "lucide-react";
const matchColor = (m) => (m >= 70 ? "text-success" : m >= 45 ? "text-primary" : "text-warning");
const matchBg = (m) => (m >= 70 ? "bg-success" : m >= 45 ? "bg-primary" : "bg-warning");
const PAGE_SIZE = 6;
const BOOKMARK_KEY = "skillgap.bookmarks.v1";
function useBookmarks() {
    const [ids, setIds] = useState([]);
    useEffect(() => {
        try {
            const raw = localStorage.getItem(BOOKMARK_KEY);
            if (raw)
                setIds(JSON.parse(raw));
        }
        catch (e) {
            console.warn(e);
        }
    }, []);
    const toggle = (id) => {
        setIds((prev) => {
            const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
            try {
                localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
            }
            catch (e) {
                console.warn(e);
            }
            return next;
        });
    };
    return { ids, toggle };
}
export const JobMatches = ({ jobs, onRestart }) => {
    const [open, setOpen] = useState(null);
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [showSavedOnly, setShowSavedOnly] = useState(false);
    const { ids: bookmarks, toggle } = useBookmarks();
    const topId = useMemo(() => (jobs.length ? jobs[0].id : null), [jobs]);
    const filtered = showSavedOnly ? jobs.filter((j) => bookmarks.includes(j.id)) : jobs;
    const slice = filtered.slice(0, visible);
    if (!jobs.length) {
        return (<div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <div className="glass-strong rounded-3xl p-12">
          <Inbox className="h-10 w-10 mx-auto text-muted-foreground mb-4"/>
          <h3 className="text-xl font-medium">No matches found</h3>
          <p className="text-sm text-muted-foreground mt-2">Try a different role or location.</p>
          <button onClick={onRestart} className="btn-ghost mt-6 inline-flex items-center gap-2">
            <RotateCcw className="h-4 w-4"/> Start over
          </button>
        </div>
      </div>);
    }
    return (<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">Job matches</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {filtered.length} {showSavedOnly ? "saved" : "live"} postings ranked by fit.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { setShowSavedOnly((s) => !s); setVisible(PAGE_SIZE); }} className={`btn-ghost inline-flex items-center gap-2 ${showSavedOnly ? "text-primary" : ""}`}>
            {showSavedOnly ? <BookmarkCheck className="h-4 w-4"/> : <Bookmark className="h-4 w-4"/>}
            {showSavedOnly ? "Showing saved" : `Saved (${bookmarks.length})`}
          </button>
          <button onClick={onRestart} className="btn-ghost inline-flex items-center gap-2">
            <RotateCcw className="h-4 w-4"/> Start over
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (<div className="glass-strong rounded-3xl p-12 text-center">
          <Bookmark className="h-8 w-8 mx-auto text-muted-foreground mb-3"/>
          <p className="text-sm text-muted-foreground">No saved jobs yet — bookmark roles you like.</p>
        </div>) : (<div className="grid md:grid-cols-2 gap-4">
        {slice.map((j) => {
                const isOpen = open === j.id;
                const isTop = j.id === topId && !showSavedOnly;
                const saved = bookmarks.includes(j.id);
                return (<motion.div key={j.id} layout whileHover={{ y: -2 }} className={`glass rounded-2xl overflow-hidden transition-all ${isTop ? "ring-1 ring-primary/40 shadow-[0_0_30px_-8px_hsl(var(--primary)/0.4)]" : "hover:border-white/15"}`}>
              <div className="p-5">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {isTop && (<span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-primary/15 border border-primary/40 text-primary uppercase tracking-wide">
                          <Crown className="h-3 w-3"/> Top match
                        </span>)}
                    </div>
                    <h3 className="font-medium leading-snug truncate">{j.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1.5">
                      <span className="inline-flex items-center gap-1"><Building2 className="h-3 w-3"/>{j.company}</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3"/>{j.location}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <div className={`text-lg font-semibold ${matchColor(j.match)}`}>{j.match}%</div>
                    <div className="text-[10px] text-muted-foreground">match</div>
                  </div>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-4">
                  <motion.div className={`h-full ${matchBg(j.match)}`} initial={{ width: 0 }} animate={{ width: `${j.match}%` }} transition={{ duration: 0.8 }}/>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setOpen(isOpen ? null : j.id)} className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition py-1.5 rounded-lg hover:bg-white/5">
                    {isOpen ? "Hide details" : "View role"}
                    <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}/>
                  </button>
                  <button onClick={() => toggle(j.id)} className={`p-2 rounded-lg border transition ${saved ? "bg-primary/15 border-primary/40 text-primary" : "bg-white/5 border-white/10 text-muted-foreground hover:text-foreground"}`} aria-label={saved ? "Remove bookmark" : "Bookmark"}>
                    {saved ? <BookmarkCheck className="h-4 w-4"/> : <Bookmark className="h-4 w-4"/>}
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {isOpen && (<motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="border-t border-white/5">
                    <div className="p-5 space-y-4">
                      {(j.salary_min || j.salary_max) && (<div className="text-xs text-muted-foreground">
                          Salary: {j.salary_min ? `₹${Math.round(j.salary_min).toLocaleString()}` : "—"}
                          {" – "}
                          {j.salary_max ? `₹${Math.round(j.salary_max).toLocaleString()}` : "—"}
                        </div>)}
                      {j.category && (<div className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-white/5 border border-white/10">
                          <Briefcase className="h-3 w-3"/> {j.category}
                        </div>)}

                      {/* Why this matches */}
                      <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
                        <div className="text-xs font-medium text-foreground mb-2">Why this matches</div>
                        <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                          {j.matched_user && j.matched_user.length
                            ? `Your ${j.matched_user.slice(0, 3).join(", ")} ${j.matched_user.length > 1 ? "skills align" : "skill aligns"} with this role.`
                            : "Match scored on overall keyword overlap with this posting."}
                        </p>
                        {j.matched_skills && j.matched_skills.length > 0 && (<div className="mb-2">
                            <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Skills you have</div>
                            <div className="flex flex-wrap gap-1.5">
                              {j.matched_skills.map((s) => (<span key={s} className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-success/10 border border-success/30 text-success">
                                  <Check className="h-2.5 w-2.5"/>{s}
                                </span>))}
                            </div>
                          </div>)}
                        {j.missing_skills && j.missing_skills.length > 0 && (<div>
                            <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Skills to develop</div>
                            <div className="flex flex-wrap gap-1.5">
                              {j.missing_skills.map((s) => (<span key={s} className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-warning/10 border border-warning/30 text-warning">
                                  <AlertTriangle className="h-2.5 w-2.5"/>{s}
                                </span>))}
                            </div>
                          </div>)}
                      </div>

                      <p className="text-sm text-muted-foreground leading-relaxed">{j.description}…</p>
                      <a href={j.url} target="_blank" rel="noreferrer" className="btn-primary inline-flex items-center gap-2 text-sm">
                        Apply on Adzuna <ExternalLink className="h-3.5 w-3.5"/>
                      </a>
                    </div>
                  </motion.div>)}
              </AnimatePresence>
            </motion.div>);
            })}
      </div>)}

      {filtered.length > visible && (<div className="mt-8 flex justify-center">
          <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn-ghost inline-flex items-center gap-2">
            Load more <ChevronDown className="h-4 w-4"/>
          </button>
        </div>)}
    </motion.div>);
};
