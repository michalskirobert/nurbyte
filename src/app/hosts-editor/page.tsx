import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import ProductMotion from "@/components/ProductMotion";
import HostsDocumentation from "@/components/HostsDocumentation";
import HostsDownloads, { DownloadFallback } from "@/components/HostsDownloads";
import { hostsRepositoryUrl, siteUrl } from "@/utils/constants/site";
import { serializeStructuredData } from "@/utils/functions/structured-data";
import {
  ArrowLeft,
  Download,
  Github,
  HardDrive,
  History,
  Search,
  ShieldCheck,
  Undo2,
  MessageSquareText,
} from "lucide-react";
import NurByteLogo from "@/components/NurByteLogo";
import styles from "./HostsEditor.module.scss";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Hosts File Editor – Free GUI for Windows, macOS & Linux",
  description:
    "Completely free, ad-free visual hosts file editor for Windows, macOS and Linux. Modern GUI for /etc/hosts with tabs, search, backups, import and safe writes.",
  keywords: [
    "hosts editor",
    "hosts file editor",
    "free hosts file editor",
    "GUI hosts editor",
    "edit hosts file",
    "edit /etc/hosts",
    "edit hosts without terminal",
    "macOS hosts editor",
    "Windows hosts editor",
    "Linux hosts editor",
    "hosts file manager",
    "developer hosts tool",
  ],
  alternates: { canonical: "/hosts-editor" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/hosts-editor`,
    title: "Hosts Editor – Free Hosts File Manager for Windows, macOS & Linux",
    description:
      "A completely free, ad-free cross-platform hosts file editor with a modern UI, tabs, Objects/Text modes, backups, safe writes and system-hosts import.",
    images: [
      {
        url: "/assets/projects/hosts-editor-2.2.0.webp",
        width: 1536,
        height: 970,
        alt: "Hosts Editor 2.2.0 desktop application by NurByte",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hosts Editor – Free GUI Hosts File Editor",
    description:
      "Free and ad-free modern hosts file editor for Windows, macOS and Linux.",
    images: ["/assets/projects/hosts-editor-2.2.0.webp"],
  },
};

export default function HostsEditorPage() {
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "NurByte", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Hosts Editor",
        item: `${siteUrl}/hosts-editor`,
      },
    ],
  };

  const faqEntries = [
    [
      "What is Hosts Editor?",
      "Hosts Editor is a completely free, ad-free desktop GUI for managing the system hosts file on macOS, Windows and Linux. It gives developers a modern visual alternative to repeatedly editing /etc/hosts or the Windows hosts file by hand.",
    ],
    [
      "Can I edit the hosts file without Terminal or nano?",
      "Yes. Hosts Editor provides a graphical Objects mode and a Text mode. Applying changes to the protected system hosts file can still require administrator or root authorization.",
    ],
    [
      "Which download should I choose?",
      "Choose x64 for Intel/AMD 64-bit computers and ARM64 for Apple Silicon or ARM-based Windows/Linux devices. On Linux, uname -m returns x86_64 for x64 and aarch64 or arm64 for ARM64.",
    ],
    [
      "Is Hosts Editor free?",
      "Yes. Hosts Editor is completely free to download and use and contains no advertisements.",
    ],
    [
      "Can Hosts Editor create backups?",
      "Yes. Hosts Editor supports manual backups and optional daily automatic backups. Automatic backups are cleaned up separately while manual backups are kept until you remove them.",
    ],
  ];

  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqEntries.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={styles.page}
      data-product-page
    >
      <ProductMotion />
      <div className={styles.scanlines} aria-hidden="true" />
      <header className={styles.header}>
        <Link
          className={styles.brand}
          href="/"
          aria-label="Back to NurByte home"
        >
          <NurByteLogo priority />
        </Link>
        <Link className={styles.back} href="/">
          <ArrowLeft aria-hidden="true" /> BACK TO HOME
        </Link>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            NURBYTE // FREE GUI HOSTS FILE EDITOR
          </p>
          <h1>
            HOSTS <span>EDITOR</span>
          </h1>
          <p className={styles.lede}>
            Hosts Editor by NurByte Software Lab is a completely free, ad-free
            visual hosts file editor for macOS, Windows and Linux with a modern
            UI, tabs, search, backups, safe writes and both Objects and Text
            editing modes.
          </p>
          <div className={styles.heroBadges}>
            <span>100% FREE</span>
            <span>NO ADS</span>
            <span>NO ACCOUNT</span>
            <span>MAC / WIN / LINUX</span>
            <span>FREE TO USE</span>
          </div>
          <div className={styles.heroActions}>
            <a className={styles.primaryAction} href="#download">
              <Download aria-hidden="true" /> DOWNLOAD HOSTS EDITOR
            </a>
            <a className={styles.secondaryAction} href={hostsRepositoryUrl}>
              <Github aria-hidden="true" /> VIEW PROJECT ON GITHUB
            </a>
          </div>
        </div>
        <figure className={styles.heroVisual}>
          <span className={styles.windowLabel}>
            HOSTS_EDITOR // SCREENSHOT 2.2.0
          </span>
          <Image
            src="/assets/projects/hosts-editor-2.2.0.webp"
            alt="Hosts Editor 2.2.0 showing settings, automatic backups, update checking, tabs and safe write status"
            width={1536}
            height={970}
            priority
            sizes="(max-width: 900px) 92vw, 48vw"
          />
          <figcaption className={styles.statusBar}>
            <span>● SAFE WRITE ENABLED</span>
            <span>MACOS / WINDOWS / LINUX</span>
          </figcaption>
        </figure>
      </section>

      <section className={styles.downloadSection} id="download">
        <div className={styles.sectionHeading} data-reveal>
          <p>CHOOSE YOUR BUILD</p>
          <h2>DOWNLOAD HOSTS EDITOR</h2>
        </div>
        <Suspense fallback={<DownloadFallback loading />}>
          <HostsDownloads />
        </Suspense>

        <aside className={styles.archHelp}>
          <div>
            <b>NOT SURE: x64 OR ARM64?</b>
            <p>
              There is no 32-bit/x86 build. Modern Intel/AMD computers normally
              use <strong>x64</strong>. Apple Silicon and ARM-based computers
              use <strong>ARM64</strong>.
            </p>
          </div>
          <code>
            <span>macOS / Linux</span>uname -m
          </code>
          <code>
            <span>RESULT</span>x86_64 → x64
            <br />
            arm64 / aarch64 → ARM64
          </code>
        </aside>
        <p className={styles.releaseNote}>
          Only packages published in the displayed release are offered. Need
          help? Follow the installation guide for your platform below.
        </p>
      </section>

      <section className={styles.features}>
        <div className={styles.sectionHeading} data-reveal>
          <p>HOSTS EDITOR BY NURBYTE</p>
          <h2>A REAL UI FOR YOUR HOSTS FILE</h2>
        </div>
        <div className={styles.featureGrid}>
          <article data-reveal>
            <HardDrive />
            <h3>TABS & WORKSPACES</h3>
            <p>
              Keep separate configurations for projects and environments instead
              of one giant manually commented hosts file.
            </p>
          </article>
          <article data-reveal>
            <Search />
            <h3>OBJECTS + TEXT</h3>
            <p>
              Work with structured host records or switch to the raw Text
              editor. Search large configurations without losing context.
            </p>
          </article>
          <article data-reveal>
            <History />
            <h3>SMART BACKUPS</h3>
            <p>
              Create manual backups or enable daily automatic snapshots.
              Automatic cleanup never removes your manual backups.
            </p>
          </article>
          <article data-reveal>
            <ShieldCheck />
            <h3>SAFE WRITES</h3>
            <p>
              Import the current system hosts file, track real changes and
              deliberately apply the selected configuration to the protected
              system file.
            </p>
          </article>
          <article data-reveal>
            <Undo2 />
            <h3>DISCARD CHANGES</h3>
            <p>
              Changed your mind? Restore the last saved hosts configuration
              instead of manually undoing every edit.
            </p>
          </article>
          <article data-reveal>
            <MessageSquareText />
            <h3>HELP & FEEDBACK</h3>
            <p>
              Built-in bug reports and feature requests support optional
              privacy-friendly diagnostics without sending hosts entries or
              personal files.
            </p>
          </article>
        </div>
      </section>

      <section className={styles.hostsInfo}>
        <div>
          <p className={styles.eyebrow}>
            EDIT HOSTS WITHOUT THE TERMINAL DETOUR
          </p>
          <h2>WHAT IS A HOSTS FILE EDITOR?</h2>
          <p>
            The hosts file maps hostnames to IP addresses locally before normal
            DNS resolution. Developers use it for local domains, staging
            servers, migrations and testing. Hosts Editor gives that system file
            a visual interface while keeping the actual hosts file as the source
            applied to your operating system.
          </p>
          <p>
            Instead of repeatedly opening <code>sudo nano /etc/hosts</code> or
            Notepad as Administrator, you can organize entries, search them,
            keep backups and apply changes from one cross-platform desktop app.
          </p>
        </div>
        <div className={styles.paths} data-reveal>
          <code>
            <b>macOS / Linux hosts file</b>
            <span>/etc/hosts</span>
          </code>
          <code>
            <b>Windows hosts file</b>
            <span>C:\Windows\System32\drivers\etc\hosts</span>
          </code>
          <code>
            <b>Typical use cases</b>
            <span>localhost · dev · staging · migrations · test domains</span>
          </code>
        </div>
      </section>

      <HostsDocumentation />

      <section className={styles.faq}>
        <div className={styles.sectionHeading} data-reveal>
          <p>HOSTS FILE HELP</p>
          <h2>HOSTS EDITOR FAQ</h2>
        </div>
        {faqEntries.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>

      <footer className={styles.footer}>
        <div>
          <b>NurByte</b> Software Lab <span>{"// HOSTS EDITOR"}</span>
        </div>
        <Link href="/docflow">EXPLORE DOCFLOW</Link>
        <Link href="/">
          <ArrowLeft aria-hidden="true" /> RETURN TO NURBYTE
        </Link>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeStructuredData(breadcrumbData),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeStructuredData(faqData) }}
      />
    </main>
  );
}
