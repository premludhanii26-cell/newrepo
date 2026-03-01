import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useResearchList } from "@/hooks/use-research";
import { SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader } from "@/components/ui/sidebar";
import { Sparkles, History, FileText, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: history, isLoading } = useResearchList();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background overflow-hidden relative">
        <Sidebar className="border-r border-white/5 glass-panel">
          <SidebarHeader className="p-6">
            <Link href="/" className="flex items-center gap-3 group cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold font-syne text-xl text-foreground tracking-tight">Nexus<span className="text-primary">AI</span></span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs uppercase tracking-widest text-muted-foreground/70 font-semibold mb-2 px-6">
                Navigation
              </SidebarGroupLabel>
              <SidebarMenu className="px-4">
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === "/"} 
                    className="rounded-xl h-11 transition-all hover:bg-white/5 data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
                  >
                    <Link href="/">
                      <Sparkles className="w-4 h-4 mr-2" />
                      <span className="font-medium">New Research</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup className="mt-6">
              <SidebarGroupLabel className="text-xs uppercase tracking-widest text-muted-foreground/70 font-semibold mb-2 px-6 flex items-center gap-2">
                <History className="w-3 h-3" /> Recent Queries
              </SidebarGroupLabel>
              
              <div className="px-4">
                {isLoading ? (
                  <div className="flex justify-center p-4">
                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  </div>
                ) : history?.length === 0 ? (
                  <div className="px-2 py-4 text-sm text-muted-foreground/60 italic text-center">
                    No past research yet
                  </div>
                ) : (
                  <SidebarMenu>
                    {history?.map((item) => (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton 
                          asChild 
                          isActive={location === `/research/${item.id}`}
                          className="rounded-xl h-auto py-3 transition-all hover:bg-white/5 data-[active=true]:bg-white/10"
                        >
                          <Link href={`/research/${item.id}`} className="flex flex-col items-start gap-1">
                            <span className="font-medium truncate w-full flex items-center gap-2">
                              {item.status === 'complete' ? (
                                <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
                              ) : item.status === 'error' ? (
                                <div className="w-2 h-2 rounded-full bg-destructive shrink-0" />
                              ) : (
                                <div className="w-2 h-2 rounded-full bg-accent animate-pulse shrink-0" />
                              )}
                              {item.question}
                            </span>
                            <span className="text-[10px] text-muted-foreground ml-5.5">
                              {format(new Date(item.createdAt!), "MMM d, h:mm a")}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                )}
              </div>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 overflow-y-auto relative">
          <motion.div 
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="min-h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </SidebarProvider>
  );
}
