import JsonLd from "@/components/JsonLd";
import HeroSection from "@/components/layout/HeroSection";
import MonetBackground from "@/components/layout/MonetBackground";
import BentoGrid from "@/components/BentoGrid";
import type { ContentItem } from "@/lib/content";
import type { HomeLocale } from "@/lib/home-content";

const HOME_OVERLAY =
  "linear-gradient(to bottom, rgba(245,240,235,0.15) 0%, rgba(245,240,235,0.15) 50%, rgba(245,240,235,0.7) 85%, #F5F0EB 100%)";

interface HomeLandingProps {
  locale: HomeLocale;
  posts: ContentItem[];
  jsonLd: Record<string, unknown>;
}

export default function HomeLanding({ locale, posts, jsonLd }: HomeLandingProps) {
  return (
    <div lang={locale}>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--text)" }}>
        <MonetBackground className="z-0" overlay={HOME_OVERLAY} saturation={0.7} />

        <HeroSection />
        <BentoGrid locale={locale} posts={posts} />
      </div>
    </div>
  );
}
