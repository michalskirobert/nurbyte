import { Apple, Download, Laptop, TerminalSquare } from "lucide-react";
import { getStableRelease } from "@/server/github/downloads";
import {
  hostsReleasesUrl,
  hostsRepositoryUrl,
  siteUrl,
} from "@/utils/constants/site";
import { serializeStructuredData } from "@/utils/functions/structured-data";
import type { StableRelease } from "@/server/github/types";
import styles from "@/app/hosts-editor/HostsEditor.module.scss";

const platforms = [
  {
    name: "macOS",
    icon: Apple,
    guide: "macos-installation",
    text: "Apple Silicon Macs use ARM64. Intel Macs use x64. DMG is recommended; ZIP is an alternative when published.",
  },
  {
    name: "Windows",
    icon: Laptop,
    guide: "windows-installation",
    text: "Intel and AMD 64-bit PCs use x64. Choose ARM64 for Windows on ARM. EXE/MSI and ZIP packages are listed separately.",
  },
  {
    name: "Linux",
    icon: TerminalSquare,
    guide: "linux-installation",
    text: "Choose x64 for x86_64 / amd64, or ARM64 for aarch64 / arm64. Use a DEB on Debian/Ubuntu, or a compatible AppImage.",
  },
] as const;

const softwareData = (release: StableRelease | null) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${siteUrl}/hosts-editor#software`,
  name: "Hosts Editor",
  alternateName: "NurByte Hosts Editor",
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "Hosts file editor",
  operatingSystem: "macOS, Windows, Linux",
  url: `${siteUrl}/hosts-editor`,
  image: `${siteUrl}/assets/projects/hosts-editor-2.2.0.webp`,
  description:
    "Free, ad-free graphical hosts file editor by NurByte Software Lab for macOS, Windows and Linux, with tabs, Objects and Text modes, search and local backups.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  creator: { "@id": `${siteUrl}/#organization` },
  sameAs: hostsRepositoryUrl,
  ...(release
    ? {
        softwareVersion: release.version,
        downloadUrl: release.assets.map((asset) => asset.url),
      }
    : {}),
});

export const DownloadFallback = ({
  loading = false,
}: {
  loading?: boolean;
}) => (
  <div className={styles.releaseNote}>
    <p role={loading ? "status" : undefined}>
      {loading
        ? "Loading current release information…"
        : "Current release information is temporarily unavailable. Check the official releases page for available downloads."}
    </p>
    <a className={styles.secondaryAction} href={hostsReleasesUrl}>
      VIEW OFFICIAL RELEASES
    </a>
  </div>
);

const HostsDownloads = async () => {
  const release = await getStableRelease();
  return (
    <>
      <div className={styles.releaseNote}>
        {release && (
          <p>
            Stable release <strong>{release.tag}</strong> · Published{" "}
            <time dateTime={release.publishedAt}>
              {release.publishedAt.slice(0, 10)}
            </time>{" "}
            · <a href={release.url}>Release notes</a>
          </p>
        )}
        {release && (
          <p>
            Downloads refresh periodically. Check the release notes for the
            newest publication and platform requirements.
          </p>
        )}
      </div>
      {!release ? (
        <DownloadFallback />
      ) : (
        <div className={styles.downloadGrid}>
          {platforms.map(({ name, icon: Icon, text, guide }) => {
            const assets = release.assets.filter(
              (asset) => asset.platform === name,
            );
            return (
              <article className={styles.platformCard} key={name}>
                <Icon aria-hidden="true" />
                <h3>{name}</h3>
                <p>{text}</p>
                <div className={styles.buildList}>
                  {assets.map((asset) => (
                    <a
                      key={asset.url}
                      className={styles.downloadButton}
                      href={asset.url}
                      aria-label={`Download Hosts Editor ${release.version} for ${name} ${asset.architecture}, ${asset.format}`}
                    >
                      <Download aria-hidden="true" />
                      <span>
                        {asset.architecture} · {asset.format}
                        <small>
                          {asset.format === "ZIP"
                            ? "Archive"
                            : asset.format === "EXE" || asset.format === "MSI"
                              ? "Installer"
                              : "Package"}
                        </small>
                      </span>
                      <small>{(asset.size / 1024 / 1024).toFixed(1)} MB</small>
                    </a>
                  ))}
                  {!assets.length && (
                    <p>
                      No compatible packages are published for {name} in this
                      release. <a href={release.url}>View release details</a>.
                    </p>
                  )}
                </div>
                <a className={styles.guideLink} href={`#${guide}`}>
                  {name} installation guide →
                </a>
              </article>
            );
          })}
        </div>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeStructuredData(softwareData(release)),
        }}
      />
    </>
  );
};

export default HostsDownloads;
