import { db } from "./db";
import { researchQueries, type InsertResearchQuery, type ResearchQuery, type AnalysisResult } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getQueries(): Promise<ResearchQuery[]>;
  getQuery(id: number): Promise<ResearchQuery | undefined>;
  createQuery(query: InsertResearchQuery): Promise<ResearchQuery>;
  updateQueryStatus(id: number, status: string, result?: AnalysisResult): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getQueries(): Promise<ResearchQuery[]> {
    return await db.select().from(researchQueries).orderBy(desc(researchQueries.createdAt));
  }

  async getQuery(id: number): Promise<ResearchQuery | undefined> {
    const [query] = await db.select().from(researchQueries).where(eq(researchQueries.id, id));
    return query;
  }

  async createQuery(insertQuery: InsertResearchQuery): Promise<ResearchQuery> {
    const [query] = await db.insert(researchQueries).values({
      question: insertQuery.question,
      status: "processing",
    }).returning();
    return query;
  }

  async updateQueryStatus(id: number, status: string, result?: AnalysisResult): Promise<void> {
    await db.update(researchQueries)
      .set({ status, result: result as any })
      .where(eq(researchQueries.id, id));
  }
}

export const storage = new DatabaseStorage();
