import { getPreferenceValues } from "@raycast/api";

export interface Preferences {
  baseUrl?: string;
  apiKey: string;
  defaultTags?: string;
}

export interface Bookmark {
  id: number;
  url: string;
  title: string | null;
  description: string | null;
  notes: string | null;
  source: string | null;
  favicon_url: string | null;
  domain: string | null;
  created_at: string;
  updated_at: string;
  tags: string[];
}

export interface BookmarkInput {
  url: string;
  title?: string;
  description?: string;
  notes?: string;
  source?: string;
  tags?: string[];
}

export interface TagCount {
  name: string;
  count: number;
}

// Mirrors the server-side tag contract: a colon-delimited chain of segments,
// each starting alphanumeric. See all-my-favs app/schemas.py TAG_PATTERN.
const TAG_SEGMENT = "[a-z0-9][a-z0-9._-]*";
export const TAG_PATTERN = new RegExp(`^${TAG_SEGMENT}(:${TAG_SEGMENT})*$`);

const DEFAULT_BASE_URL = "https://favs.kjaymiller.dev";

function getConfig(): { baseUrl: string; apiKey: string } {
  const prefs = getPreferenceValues<Preferences>();
  const baseUrl = (prefs.baseUrl?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
  return { baseUrl, apiKey: prefs.apiKey.trim() };
}

/**
 * Split a free-form tag string (comma- or whitespace-separated) into normalized,
 * de-duplicated tags. Throws on any segment that violates the server tag pattern.
 */
export function parseTags(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const piece of raw.split(/[\s,]+/)) {
    const tag = piece.trim().toLowerCase();
    if (!tag) continue;
    if (!TAG_PATTERN.test(tag)) {
      throw new Error(`Invalid tag: "${piece}" (expected wytcher-style tag:subtag)`);
    }
    if (!seen.has(tag)) {
      seen.add(tag);
      out.push(tag);
    }
  }
  return out;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const { baseUrl, apiKey } = getConfig();
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let detail = `${response.status} ${response.statusText}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body?.detail) detail = body.detail;
    } catch {
      // non-JSON error body — keep the status line
    }
    if (response.status === 401) {
      throw new Error("Unauthorized — check your API key in extension preferences.");
    }
    throw new Error(detail);
  }

  return (await response.json()) as T;
}

export async function createBookmark(input: BookmarkInput): Promise<Bookmark> {
  return request<Bookmark>("/api/bookmarks", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function listTags(): Promise<TagCount[]> {
  return request<TagCount[]>("/api/tags");
}
