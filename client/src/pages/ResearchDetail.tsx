import { useParams, Link } from "wouter";
import { useResearch } from "@/hooks/use-research";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Lightbulb, ExternalLink, Activity, Network, ArrowLeft, Sparkles } from "lucide-react";
import type { AnalysisResult } from "@shared/schema";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function ResearchDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  
  const { data: research, isLoading, error } = useResearch(id);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[90vh]">
          <div className="flex flex-col items-center gap-4 text-muted-foreground">
            <Network className="w-8 h-8 animate-pulse text-primary" />
            <p>Loading records...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !research) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[90vh]">
          <div className="glass-card p-8 rounded-3xl text-center max-w-md w-full">
            <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Research Not Found</h2>
            <p className="text-muted-foreground mb-6">We couldn't locate the research query you're looking for.</p>
            <Link href="/" className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors font-medium">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  const isProcessing = research.status === 'pending' || research.status === 'processing';
  const isError = research.status === 'error';
  // Parse safely as backend uses JSONB
  const result = research.result as AnalysisResult | null;

  return (
    <AppLayout>
      <div className="p-6 md:p-10 lg:p-12 max-w-7xl mx-auto w-full">
        
        {/* Header Section */}
        <div className="mb-10 lg:mb-16">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-6 font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" /> New Research
          </Link>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground leading-tight">
            {research.question}
          </h1>
        </div>

        {/* Status Handling */}
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 lg:py-32 glass-card rounded-3xl relative overflow-hidden"
          >
            {/* Cool background radar effect */}
            <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
              <div className="w-[40rem] h-[40rem] border border-primary rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
              <div className="w-[30rem] h-[30rem] border border-accent rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite_0.5s] absolute"></div>
            </div>

            <Activity className="w-16 h-16 text-primary mb-6 animate-bounce" />
            <h2 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent mb-4">
              AI Agents analyzing sources...
            </h2>
            <p className="text-muted-foreground max-w-md text-center">
              Our Optimistic and Skeptic agents are cross-referencing data to synthesize the best recommendation. This takes a few moments.
            </p>
          </motion.div>
        )}

        {isError && (
          <div className="glass-card border-destructive/30 p-8 rounded-3xl flex items-start gap-4 bg-destructive/5">
            <AlertTriangle className="w-8 h-8 text-destructive shrink-0" />
            <div>
              <h3 className="text-xl font-bold text-destructive mb-2">Analysis Failed</h3>
              <p className="text-foreground/80">An error occurred while the agents were analyzing the sources. Please try rewording your question and submit again.</p>
            </div>
          </div>
        )}

        {/* Results Dashboard */}
        {!isProcessing && !isError && result && (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-8"
          >
            {/* Recommendation Hero Card */}
            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-8 md:p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="p-3 bg-primary/20 rounded-xl">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold">Final Recommendation</h2>
              </div>
              <p className="text-xl md:text-2xl leading-relaxed text-foreground/90 font-medium relative z-10">
                {result.recommendation}
              </p>
            </motion.div>

            {/* Opportunities & Risks Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Opportunities */}
              <motion.div variants={itemVariants} className="glass-card rounded-3xl p-8 hover-elevate border-t-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
                <div className="flex items-center gap-3 mb-8">
                  <CheckCircle className="w-6 h-6 text-emerald-400" />
                  <h3 className="text-2xl font-bold">Opportunities</h3>
                </div>
                <ul className="space-y-4">
                  {result.opportunities.map((opp, idx) => (
                    <li key={idx} className="flex items-start gap-3 bg-white/5 p-4 rounded-2xl">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                      <span className="text-foreground/80 leading-relaxed">{opp}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Risks */}
              <motion.div variants={itemVariants} className="glass-card rounded-3xl p-8 hover-elevate border-t-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.05)]">
                <div className="flex items-center gap-3 mb-8">
                  <AlertTriangle className="w-6 h-6 text-rose-400" />
                  <h3 className="text-2xl font-bold">Risks & Caveats</h3>
                </div>
                <ul className="space-y-4">
                  {result.risks.map((risk, idx) => (
                    <li key={idx} className="flex items-start gap-3 bg-white/5 p-4 rounded-2xl">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(251,113,133,0.8)]" />
                      <span className="text-foreground/80 leading-relaxed">{risk}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>

            {/* Sources Section */}
            <motion.div variants={itemVariants} className="pt-8">
              <div className="flex items-center gap-3 mb-6 px-2">
                <Lightbulb className="w-5 h-5 text-accent" />
                <h3 className="text-xl font-bold">Verified Sources</h3>
                <span className="text-sm text-muted-foreground ml-auto bg-white/5 px-3 py-1 rounded-full">Used for credibility weighting</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {result.sources.map((source, idx) => (
                  <a 
                    key={idx}
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-card p-5 rounded-2xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 group flex flex-col justify-between h-full"
                  >
                    <h4 className="font-semibold mb-3 line-clamp-2 group-hover:text-accent transition-colors">
                      {source.title}
                    </h4>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-xs text-muted-foreground truncate max-w-[80%]">
                        {new URL(source.url).hostname}
                      </span>
                      <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
                    </div>
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
