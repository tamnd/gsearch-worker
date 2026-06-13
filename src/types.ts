import type { BrowserWorker } from "@cloudflare/puppeteer";

export interface Env {
  BROWSER: BrowserWorker;
}

export const VERTICALS = [
  "web",
  "images",
  "videos",
  "news",
  "shopping",
  "books",
] as const;

export type Vertical = (typeof VERTICALS)[number];

export interface OrganicResult {
  position: number;
  title: string;
  url: string;
  displayed_url: string;
  snippet: string;
}

export interface SerpResult {
  query: string;
  vertical: Vertical;
  url: string;
  lang: string;
  country: string;
  detected_features: string[];
  features: Record<string, unknown>;
  organic_results: OrganicResult[];
  people_also_ask: { question: string }[];
  related_searches: string[];
  top_stories: { title: string; source: string; url: string }[];
  vertical_results: unknown;
  result_stats: string;
  response_ms: number;
  fetched_at: string;
  blocked: boolean;
  error?: string;
}

export interface SearchOpts {
  q: string;
  vertical: Vertical;
  lang: string;
  country: string;
}
