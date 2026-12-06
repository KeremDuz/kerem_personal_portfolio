"use client";

import Image from "next/image";
import { ArrowUpRight, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import clientWebsites from "@/data/clientWebsites";
import { analyticsAPI } from "@/lib/api";
import { PHONE_DISPLAY, telHref } from "@/lib/contact";

/** Live client sites as screenshot cards, closed by a "yours next" call tile
 *  that also keeps the three-column grid even. */
export default function ClientWebsiteGrid() {
    const t = useTranslations("ProjectsPage");
    const locale = useLocale() === "en" ? "en" : "tr";

    return (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clientWebsites.map((site, index) => (
                <li key={site.url}>
                    <a
                        href={site.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => analyticsAPI.track("open_website", site.name)}
                        className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/[0.07] bg-dark-card/60 transition-colors duration-200 hover:border-cyber-green/35 focus-visible:border-cyber-green focus-visible:outline-none"
                    >
                        <div className="relative aspect-[16/10] overflow-hidden border-b border-white/[0.06] bg-white/5">
                            <Image
                                src={site.image}
                                alt={`${site.name} — ${site.category[locale]}`}
                                fill
                                priority={index < 3}
                                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                            />
                        </div>

                        <div className="flex flex-1 flex-col p-4">
                            <div className="flex items-center justify-between gap-3">
                                <span className="font-mono text-[11px] uppercase tracking-wider text-cyber-green/75">
                                    {site.category[locale]}
                                </span>
                                <span className="truncate font-mono text-[11px] text-gray-500">
                                    {site.url.replace(/^https?:\/\/(www\.)?/, "")}
                                </span>
                            </div>
                            <h3 className="mt-1.5 flex items-center gap-1.5 font-display text-base font-semibold text-gray-100 transition-colors group-hover:text-cyber-green">
                                {site.name}
                                <ArrowUpRight
                                    size={16}
                                    aria-hidden="true"
                                    className="shrink-0 text-gray-600 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyber-green"
                                />
                            </h3>
                            <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-gray-400">
                                {site.description[locale]}
                            </p>
                        </div>
                    </a>
                </li>
            ))}

            <li>
                <a
                    href={telHref}
                    onClick={() => analyticsAPI.track("contact_call", PHONE_DISPLAY)}
                    className="group flex h-full min-h-[220px] flex-col items-start justify-end gap-3 rounded-xl border border-dashed border-cyber-green/35 bg-cyber-green/[0.05] p-5 transition-colors duration-200 hover:border-cyber-green/70 hover:bg-cyber-green/[0.09] focus-visible:border-cyber-green focus-visible:outline-none"
                >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cyber-green text-dark-bg">
                        <Phone size={19} strokeWidth={2.2} />
                    </span>
                    <span className="font-display text-lg font-semibold text-gray-100">{t("nextTitle")}</span>
                    <span className="text-[13px] leading-5 text-gray-400">{t("nextDesc")}</span>
                    <span className="font-mono text-sm font-semibold text-cyber-green">{PHONE_DISPLAY}</span>
                </a>
            </li>
        </ul>
    );
}
