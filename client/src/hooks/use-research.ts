import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { ResearchQuery, InsertResearchQuery } from "@shared/schema";

export function useResearchList() {
  return useQuery({
    queryKey: [api.research.list.path],
    queryFn: async () => {
      const res = await fetch(api.research.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch research history");
      return (await res.json()) as ResearchQuery[];
    },
  });
}

export function useResearch(id: number) {
  return useQuery({
    queryKey: [api.research.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.research.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch research");
      return (await res.json()) as ResearchQuery;
    },
    // Poll every 2 seconds if the query is still processing
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data && (data.status === 'pending' || data.status === 'processing')) {
        return 2000;
      }
      return false;
    },
  });
}

export function useCreateResearch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertResearchQuery) => {
      const res = await fetch(api.research.create.path, {
        method: api.research.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create research query");
      return (await res.json()) as ResearchQuery;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.research.list.path] });
    },
  });
}
