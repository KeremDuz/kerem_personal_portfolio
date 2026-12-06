"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import clientWebsites from "@/data/clientWebsites";
import type { Project } from "@/lib/api";
import ClientWebsiteGrid from "./ClientWebsites";
import Projects, { STATIC_PROJECT_COUNT } from "./Projects";

type Tab = "websites" | "projects";
const TABS: Tab[] = ["websites", "projects"];

/** The work itself, right under the hero: client websites and my own projects
 *  share one spot behind two tabs instead of two long stacked sections. */
export default function WorkShowcase({ initialProjects = [] }: { initialProjects?: Project[] }) {
    const t = useTranslations("ProjectsPage");
    const [active, setActive] = useState<Tab>("websites");
    const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ websites: null, projects: null });

    const counts: Record<Tab, number> = {
        websites: clientWebsites.length,
        projects: initialProjects.length || STATIC_PROJECT_COUNT,
    };

    // Deep links: /projects#projects or #websites open that tab.
    useEffect(() => {
        const fromHash = () => {
            const hash = window.location.hash.slice(1);
            if (hash === "websites" || hash === "projects") setActive(hash);
        };
        fromHash();
        window.addEventListener("hashchange", fromHash);
        return () => window.removeEventListener("hashchange", fromHash);
    }, []);

    const select = (tab: Tab) => {
        setActive(tab);
        window.history.replaceState(null, "", `#${tab}`);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const next = TABS[(TABS.indexOf(active) + 1) % TABS.length];
        select(next);
        tabRefs.current[next]?.focus();
    };

    return (
        <section id="work" className="relative scroll-mt-24 pb-16 md:pb-20">
            <div className="mx-auto max-w-6xl px-6">
                <div
                    role="tablist"
                    aria-label={t("workLabel")}
                    onKeyDown={onKeyDown}
                    className="mb-6 inline-flex rounded-xl border border-white/[0.08] bg-white/[0.02] p-1"
                >
                    {TABS.map((tab) => {
                        const selected = active === tab;
                        return (
                            <button
                                key={tab}
                                ref={(node) => {
                                    tabRefs.current[tab] = node;
                                }}
                                id={`tab-${tab}`}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                aria-controls={`panel-${tab}`}
                                tabIndex={selected ? 0 : -1}
                                onClick={() => select(tab)}
                                className={`relative flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyber-green ${selected ? "text-dark-bg" : "text-gray-400 hover:text-gray-200"}`}
                            >
                                {selected && (
                                    <motion.span
                                        layoutId="work-tab"
                                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                                        className="absolute inset-0 rounded-lg bg-cyber-green"
                                    />
                                )}
                                <span className="relative">{t(tab === "websites" ? "tabWebsites" : "tabProjects")}</span>
                                <span
                                    className={`relative rounded-md px-1.5 font-mono text-[11px] ${selected ? "bg-dark-bg/15" : "bg-white/[0.06] text-gray-500"}`}
                                >
                                    {counts[tab]}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div
                    id="panel-websites"
                    role="tabpanel"
                    aria-labelledby="tab-websites"
                    hidden={active !== "websites"}
                >
                    <ClientWebsiteGrid />
                </div>
                <div
                    id="panel-projects"
                    role="tabpanel"
                    aria-labelledby="tab-projects"
                    hidden={active !== "projects"}
                >
                    <Projects initialProjects={initialProjects} bare />
                </div>
            </div>
        </section>
    );
}
