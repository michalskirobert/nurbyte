import { hostsRepositoryUrl } from "../../utils/constants/site";
import type { DownloadAsset, StableRelease } from "./types";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const officialUrl = (value: unknown, prefix: string): value is string => {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return (
      url.origin === "https://github.com" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      url.pathname.startsWith(prefix)
    );
  } catch {
    return false;
  }
};

export const classifyAsset = (
  name: string,
): Pick<DownloadAsset, "platform" | "architecture" | "format"> | null => {
  const extension = name
    .match(/\.(dmg|zip|exe|msi|appimage|deb)$/i)?.[1]
    ?.toLowerCase();
  if (!extension) return null;
  const tokens = name
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .split(/[-_.\s]+/);
  const arm = tokens.includes("arm64") || tokens.includes("aarch64");
  const x64 =
    tokens.includes("x64") ||
    tokens.includes("amd64") ||
    /(?:^|[-.\s])x86_64(?:[-.\s]|$)/i.test(name);
  const universal = tokens.includes("universal");
  if (Number(arm) + Number(x64) + Number(universal) !== 1) return null;
  const architecture = arm ? "ARM64" : x64 ? "x64" : "Universal";
  const mac = tokens.some((token) =>
    ["mac", "macos", "darwin", "osx"].includes(token),
  );
  const windows = tokens.some((token) =>
    ["win", "win32", "windows"].includes(token),
  );
  const linux = tokens.includes("linux");
  if (Number(mac) + Number(windows) + Number(linux) > 1) return null;
  if (
    (extension === "dmg" || (extension === "zip" && mac)) &&
    !windows &&
    !linux
  )
    return {
      platform: "macOS",
      architecture,
      format: extension === "dmg" ? "DMG" : "ZIP",
    };
  if (
    (["exe", "msi"].includes(extension) || (extension === "zip" && windows)) &&
    !mac &&
    !linux &&
    !universal
  )
    return {
      platform: "Windows",
      architecture,
      format: extension === "exe" ? "EXE" : extension === "msi" ? "MSI" : "ZIP",
    };
  if (["appimage", "deb"].includes(extension) && !mac && !windows && !universal)
    return {
      platform: "Linux",
      architecture,
      format: extension === "deb" ? "DEB" : "AppImage",
    };
  return null;
};

export const parseStableRelease = (value: unknown): StableRelease | null => {
  if (
    !isRecord(value) ||
    value.draft !== false ||
    value.prerelease !== false ||
    typeof value.tag_name !== "string" ||
    !/^v?\d+\.\d+\.\d+$/.test(value.tag_name) ||
    typeof value.published_at !== "string" ||
    !Number.isFinite(Date.parse(value.published_at)) ||
    !Array.isArray(value.assets)
  )
    return null;
  const tag = value.tag_name;
  const repositoryPath = new URL(hostsRepositoryUrl).pathname;
  if (
    !officialUrl(value.html_url, `${repositoryPath}/releases/tag/`) ||
    new URL(value.html_url).pathname.slice(
      `${repositoryPath}/releases/tag/`.length,
    ) !== encodeURIComponent(tag)
  )
    return null;
  const prefix = `${repositoryPath}/releases/download/`;
  const assets: DownloadAsset[] = [];
  const urls = new Set<string>();
  for (const asset of value.assets) {
    if (
      !isRecord(asset) ||
      typeof asset.name !== "string" ||
      asset.state !== "uploaded" ||
      typeof asset.size !== "number" ||
      !Number.isSafeInteger(asset.size) ||
      asset.size <= 0 ||
      !officialUrl(asset.browser_download_url, prefix)
    )
      continue;
    const segments = new URL(asset.browser_download_url).pathname
      .slice(prefix.length)
      .split("/");
    let decoded: string[];
    try {
      decoded = segments.map(decodeURIComponent);
    } catch {
      continue;
    }
    if (
      decoded.length !== 2 ||
      decoded[0] !== tag ||
      decoded[1] !== asset.name ||
      urls.has(asset.browser_download_url)
    )
      continue;
    const target = classifyAsset(asset.name);
    if (!target) continue;
    urls.add(asset.browser_download_url);
    assets.push({
      name: asset.name,
      url: asset.browser_download_url,
      size: asset.size,
      ...target,
    });
  }
  const order = ["DMG", "EXE", "MSI", "AppImage", "DEB", "ZIP"];
  assets.sort(
    (a, b) =>
      a.architecture.localeCompare(b.architecture) ||
      order.indexOf(a.format) - order.indexOf(b.format) ||
      a.name.localeCompare(b.name),
  );
  return {
    version: tag.replace(/^v/, ""),
    tag,
    url: value.html_url,
    publishedAt: value.published_at,
    assets,
  };
};
