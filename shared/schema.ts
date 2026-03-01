import { pgTable, text, serial, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const researchQueries = pgTable("research_queries", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  status: text("status").notNull().default("pending"), // pending, processing, complete, error
  result: jsonb("result"), // { opportunities: [], risks: [], recommendation: "", sources: [{ url, title }] }
  createdAt: timestamp("created_at").defaultNow(),
});

export const analysisResultSchema = z.object({
  opportunities: z.array(z.string()),
  risks: z.array(z.string()),
  recommendation: z.string(),
  sources: z.array(z.object({
    url: z.string(),
    title: z.string()
  }))
});

export const insertResearchQuerySchema = createInsertSchema(researchQueries).pick({
  question: true,
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;
export type InsertResearchQuery = z.infer<typeof insertResearchQuerySchema>;
export type ResearchQuery = typeof researchQueries.$inferSelect;
