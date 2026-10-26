export type Platform = "macOS" | "Windows" | "Linux";
export type Architecture = "x64" | "ARM64" | "Universal";
export type PackageFormat = "DMG" | "ZIP" | "EXE" | "MSI" | "AppImage" | "DEB";

export type DownloadAsset = {
  name: string;
  url: string;
  size: number;
  platform: Platform;
  architecture: Architecture;
  format: PackageFormat;
};

export type StableRelease = {
  version: string;
  tag: string;
  url: string;
  publishedAt: string;
  assets: DownloadAsset[];
};
