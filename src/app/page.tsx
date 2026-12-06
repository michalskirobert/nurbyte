import type { Metadata } from "next";
import { siteUrl } from "@/utils/constants/site";
import "../styles/master.scss";
import HomeBackground from "@/components/HomeBackground";
import background from "@/components/HomeBackground/HomeBackground.module.scss";
import AppIntro from "@/components/AppIntro/AppIntro";
import SectionReveal from "@/components/motion/SectionReveal";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Header from "@/components/Header";
import Home from "@/components/Home";
import Projects from "@/components/Projects";
import Tech from "@/components/Tech";
export const metadata: Metadata = {
  description:
    "Software engineering, web development, web design, SaaS and developer tools by NurByte Software Lab. Building modern websites and web apps for clients in Poland, Europe and Asia.",
  keywords: [
    "software engineering",
    "software development",
    "web development",
    "web developer",
    "web design",
    "website development",
    "website creation",
    "frontend development",
    "React developer",
    "Next.js developer",
    "TypeScript developer",
    "SaaS development",
    "custom web applications",
    "developer tools",
    "DocFlow",
    "document workflow software",
    "Hosts Editor",
    "hosts file editor",
    "free hosts editor",
    "NurByte",
    "NurByte Software Lab",
    "Poland",
    "European Union",
    "Indonesia",
    "Singapore",
    "Malaysia",
    "Japan",
    "South Korea",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/`,
    siteName: "NurByte Software Lab",
    title: "NurByte Software Lab | Software Engineering & Web Development",
    description:
      "Custom websites, web applications, SaaS products and developer tools built with modern software engineering.",
    images: [
      {
        url: "/social-preview.jpeg",
        width: 1200,
        height: 630,
        alt: "NurByte Software Lab portfolio",
      },
    ],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "NurByte Software Lab | Software Engineering & Web Development",
    description:
      "Software engineering, web development, SaaS products and developer tools by NurByte Software Lab.",
    images: ["/social-preview.jpeg"],
  },
};

export default function Page() {
  return (
    <>
      <AppIntro />
      <Header />
      <main className={background.page} id="main-content" tabIndex={-1}>
        <HomeBackground />
        <SectionReveal />
        <Home />
        <Projects />
        <About />
        <Tech />
        <Contact />
      </main>
    </>
  );
}
