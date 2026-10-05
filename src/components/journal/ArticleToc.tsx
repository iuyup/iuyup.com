"use client";

import { useEffect, useState } from "react";
import styles from "./ArticleToc.module.css";

type Section = { id: string; title: string; level: number };

export default function ArticleToc({ locale }: { locale: string }) {
  const [sections, setSections] = useState<Section[]>([]);
  const [active, setActive] = useState("");
  const [expanded, setExpanded] = useState(false);
  const label = locale === "en" ? "On this page" : "章节目录";

  useEffect(() => {
    const article = document.getElementById("article-content");
    if (!article) return;
    let headings: HTMLElement[] = [];
    let frame = 0;
    const updateActive = () => {
      frame = 0;
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > 120) break;
        current = heading;
      }
      setActive(current?.id || "");
    };
    const collect = () => {
      headings = Array.from(article.querySelectorAll<HTMLElement>("h1[id], h2[id], h3[id]"));
      setSections(headings.map((heading) => ({
        id: heading.id,
        title: heading.textContent?.trim() || "",
        level: Number(heading.tagName.slice(1)),
      })).filter((section) => section.title));
      updateActive();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateActive);
    };
    collect();
    // MDX may arrive in a streamed server-rendered boundary.
    const observer = new MutationObserver(collect);
    observer.observe(article, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (sections.length < 3) return null;
  const minLevel = Math.min(...sections.map((section) => section.level));

  return (
    <nav className={styles.toc} aria-label={label}>
      <p className={styles.desktopLabel}>{label}</p>
      <button className={styles.toggle} aria-expanded={expanded} aria-controls="article-toc-links"
        onClick={() => setExpanded(!expanded)}>
        {label}<span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      <ol id="article-toc-links" className={`${styles.list} ${expanded ? styles.expanded : ""}`}>
        {sections.map((section) => (
          <li key={section.id} style={{ paddingInlineStart: `${(section.level - minLevel) * 0.85}rem` }}>
            <a href={`#${encodeURIComponent(section.id)}`} aria-current={active === section.id ? "location" : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                const target = document.getElementById(section.id);
                if (!target) return;
                event.preventDefault();
                setExpanded(false);
                // Wait until collapsing the mobile list has settled its layout.
                requestAnimationFrame(() => {
                  window.history.pushState(null, "", `#${encodeURIComponent(section.id)}`);
                  target.tabIndex = -1;
                  target.focus({ preventScroll: true });
                  target.scrollIntoView({ block: "start", behavior: "instant" });
                  setActive(section.id);
                });
              }}>{section.title}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
