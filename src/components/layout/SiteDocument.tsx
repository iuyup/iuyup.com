import "@/app/globals.css";
import { rootFontVariables } from "@/app/fonts";
import FloatingControls from "@/components/ui/FloatingControls";
import { getTranslationPairs } from "@/lib/content-translations";
import type { HomeLocale } from "@/lib/home-content";

export default function SiteDocument({ children, locale }: { children: React.ReactNode; locale: HomeLocale }) {
  return (
    <html lang={locale} className={rootFontVariables} data-scroll-behavior="smooth">
      <body>
        {children}
        <FloatingControls translations={getTranslationPairs()} />
      </body>
    </html>
  );
}
