import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { analysisResultSchema } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Seed initial data
  const existingQueries = await storage.getQueries();
  if (existingQueries.length === 0) {
    const seedQuery = await storage.createQuery({ question: "Is artificial intelligence a threat to jobs?" });
    await storage.updateQueryStatus(seedQuery.id, "complete", {
      opportunities: ["Automates repetitive tasks", "Creates new AI-focused jobs", "Enhances productivity"],
      risks: ["Displacement of entry-level jobs", "Requires reskilling of workforce", "Potential bias in automation"],
      recommendation: "Embrace AI as a tool for augmentation rather than replacement. Invest in reskilling programs.",
      sources: [
        { title: "World Economic Forum - The Future of Jobs", url: "https://www.weforum.org/reports/the-future-of-jobs-report-2023" },
        { title: "MIT Technology Review - AI and the Workforce", url: "https://www.technologyreview.com/topic/artificial-intelligence/" }
      ]
    });
  }

  app.get(api.research.list.path, async (req, res) => {
    const queries = await storage.getQueries();
    res.json(queries);
  });

  app.get(api.research.get.path, async (req, res) => {
    const query = await storage.getQuery(Number(req.params.id));
    if (!query) {
      return res.status(404).json({ message: "Research query not found" });
    }
    res.json(query);
  });

  app.post(api.research.create.path, async (req, res) => {
    try {
      const input = api.research.create.input.parse(req.body);
      const query = await storage.createQuery(input);
      res.status(201).json(query);

      // Start asynchronous processing
      processResearchQuery(query.id, input.question).catch(console.error);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}

async function processResearchQuery(queryId: number, question: string) {
  try {
    const prompt = `You are a group of specialized AI agents (Optimistic Agent, Skeptical Agent, and Final Decider) performing a multi-source analysis on the following question:
"${question}"

Analyze the topic thoroughly. Provide:
1. Opportunities (3-5 points)
2. Risks (3-5 points)
3. A Final Recommendation / Decision
4. 3 to 5 real-world sources (include accurate URLs and titles) that provide credibility for your analysis.

Output JSON exactly matching this structure:
{
  "opportunities": ["...", "..."],
  "risks": ["...", "..."],
  "recommendation": "...",
  "sources": [
    {"title": "...", "url": "https://..."}
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No content received from AI");

    const parsed = analysisResultSchema.parse(JSON.parse(content));

    await storage.updateQueryStatus(queryId, "complete", parsed);
  } catch (error) {
    console.error("Research processing failed:", error);
    await storage.updateQueryStatus(queryId, "error");
  }
}
