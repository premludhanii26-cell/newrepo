import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateResearch } from "@/hooks/use-research";
import { motion } from "framer-motion";
import { Search, Sparkles, ArrowRight } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [, setLocation] = useLocation();
  const createMutation = useCreateResearch();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    createMutation.mutate(
      { question: question.trim() },
      {
        onSuccess: (data) => {
          setLocation(`/research/${data.id}`);
        },
      }
    );
  };

  return (
    <AppLayout>
      <div className="flex flex-col items-center justify-center min-h-[90vh] px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center mb-12 space-y-6"
        >
          <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-4 backdrop-blur-sm shadow-[0_0_20px_rgba(139,92,246,0.2)]">
            <Sparkles className="w-4 h-4 mr-2" /> Multi-Agent Intelligence
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground leading-[1.1]">
            Uncover deep insights <br className="hidden md:block" />
            <span className="text-gradient">in seconds.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
            Deploy a swarm of AI agents to cross-analyze sources, weigh optimism vs skepticism, and synthesize definitive recommendations.
          </p>
        </motion.div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full relative z-10"
        >
          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary via-accent to-primary rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200 animate-gradient"></div>
            
            <div className="relative flex flex-col sm:flex-row items-center bg-card/80 backdrop-blur-xl border border-white/10 rounded-3xl p-2 shadow-2xl">
              <div className="flex-1 flex items-center w-full px-4 py-3">
                <Search className="w-6 h-6 text-muted-foreground mr-4 shrink-0" />
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask anything... e.g. 'Should we migrate to a microservices architecture?'"
                  className="w-full bg-transparent text-lg text-foreground placeholder:text-muted-foreground/50 border-none outline-none resize-none overflow-hidden min-h-[56px] focus:ring-0 leading-relaxed"
                  rows={2}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                />
              </div>
              
              <button
                type="submit"
                disabled={!question.trim() || createMutation.isPending}
                className="w-full sm:w-auto m-2 sm:m-0 px-8 py-4 sm:py-5 rounded-2xl font-bold text-base
                  bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25
                  hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5
                  active:translate-y-0 active:shadow-md
                  disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                  transition-all duration-300 ease-out flex items-center justify-center gap-2 shrink-0"
              >
                {createMutation.isPending ? (
                  "Initiating..."
                ) : (
                  <>
                    Research <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </form>
          
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <span className="text-sm text-muted-foreground">Try asking:</span>
            {["Impact of Quantum Computing on Crypto", "Future of Remote Work 2030", "Solid State Batteries viability"].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setQuestion(suggestion)}
                className="text-sm px-3 py-1 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 text-foreground/80 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
