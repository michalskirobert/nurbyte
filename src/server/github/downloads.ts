import "server-only";
import { cache } from "react";
import { hostsRepository } from "../../utils/constants/site";
import { parseStableRelease } from "./release";
import type { StableRelease } from "./types";

export const getStableRelease = cache(
  async (): Promise<StableRelease | null> => {
    try {
      const response = await fetch(
        `https://api.github.com/repos/${hostsRepository}/releases/latest`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "NurByte-Website",
          },
          next: { revalidate: 1800 },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!response.ok) return null;
      return parseStableRelease(await response.json());
    } catch {
      return null;
    }
  },
);
