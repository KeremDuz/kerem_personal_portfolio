"use client";

import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { analyticsAPI } from "@/lib/api";
import { PHONE_DISPLAY, telHref, whatsappHref } from "@/lib/contact";
import { processSteps, sectors, webServices } from "@/data/webServices";

/** The /projects page around the work grid: a short hero, one compact
 *  services block and a call band. Every call to action is a phone call or a
 *  WhatsApp message. */

function useLang(): "tr" | "en" {
    return useLocale() === "en" ? "en" : "tr";
}

export function CallButton({ size = "md" }: { size?: "md" | "lg" }) {
    const t = useTranslations("ProjectsPage");
    return (
        <a
            href={telHref}
            onClick={() => analyticsAPI.track("contact_call", PHONE_DISPLAY)}
            className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-xl bg-cyber-green font-semibold text-dark-bg shadow-lg shadow-cyber-green/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-cyber-green/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber-green ${size === "lg" ? "px-6 py-3.5 text-base" : "px-5 py-2.5 text-sm"}`}
        >
            <Phone size={size === "lg" ? 19 : 16} strokeWidth={2.2} />
            <span className="whitespace-nowrap">
                {t("callNow")} <span className="font-mono">· {PHONE_DISPLAY}</span>
            </span>
        </a>
    );
}

function WhatsAppButton() {
    const t = useTranslations("ProjectsPage");
    return (
        <a
            href={whatsappHref(t("whatsappMessage"))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => analyticsAPI.track("contact_whatsapp", PHONE_DISPLAY)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-gray-200 transition-colors hover:border-cyber-green/40 hover:text-cyber-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber-green"
        >
            <MessageCircle size={16} strokeWidth={2} />
            {t("whatsapp")}
        </a>
    );
}

/** One screen-third, not a full screen: the work starts right below it. */
export function WorkHero() {
    const t = useTranslations("ProjectsPage");

    return (
        <section className="relative overflow-hidden pt-28 pb-8 md:pt-32 md:pb-10">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-48 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-cyber-green/10 blur-[120px]"
            />
            <div className="relative mx-auto max-w-6xl px-6">
                <Link
                    href="/"
                    className="mb-5 inline-flex items-center gap-1.5 font-mono text-xs text-gray-500 transition-colors hover:text-cyber-green"
                >
                    <ArrowLeft size={14} />
                    {t("back")}
                </Link>

                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <p lang="en" className="mb-2 font-mono text-sm text-cyber-green/60">
                            {t("tag")}
                        </p>
                        <h1 className="text-4xl font-bold leading-tight text-gray-100 md:text-5xl">
                            {t("title1")} <span className="text-gradient-cyber">{t("title2")}</span>
                        </h1>
                        <p className="mt-3 text-base leading-relaxed text-gray-400">{t("desc")}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-3">
                        <CallButton />
                        <WhatsAppButton />
                    </div>
                </div>
            </div>
        </section>
    );
}

/** Services, who they're for and how a job runs, in one block instead of
 *  three full-height sections. */
export function ServicesSection() {
    const t = useTranslations("ProjectsPage");
    const lang = useLang();

    return (
        <section id="services" className="relative scroll-mt-24 py-16 md:py-20">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-green/20 to-transparent" />
            <div className="mx-auto max-w-6xl px-6">
                <p lang="en" className="mb-2 font-mono text-sm text-cyber-green/60">
                    {t("servicesTag")}
                </p>
                <h2 className="text-3xl font-bold text-gray-100 md:text-4xl">
                    {t("servicesTitle1")} <span className="text-gradient-cyber">{t("servicesTitle2")}</span>
                </h2>

                <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                    {webServices.map((service) => (
                        <li key={service.title.en} className="flex gap-3.5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyber-green/20 bg-cyber-green/10">
                                <service.icon size={18} className="text-cyber-green" strokeWidth={1.7} aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                                <span className="block text-[15px] font-semibold text-gray-100">{service.title[lang]}</span>
                                <span className="mt-0.5 block text-[13px] leading-5 text-gray-400">
                                    {service.description[lang]}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>

                <div className="mt-12 grid gap-8 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 md:p-7 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
                    <div>
                        <h3 className="font-mono text-xs uppercase tracking-wider text-cyber-green/75">
                            {t("sectorsLabel")}
                        </h3>
                        <ul className="mt-4 flex flex-wrap gap-2">
                            {sectors.map((sector) => (
                                <li
                                    key={sector.label.en}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[13px] text-gray-300"
                                >
                                    <sector.icon size={14} className="text-cyber-green/80" strokeWidth={1.7} aria-hidden="true" />
                                    {sector.label[lang]}
                                </li>
                            ))}
                        </ul>
                        <p className="mt-3 text-[13px] text-gray-500">{t("sectorsMore")}</p>
                    </div>

                    <div>
                        <h3 className="font-mono text-xs uppercase tracking-wider text-cyber-green/75">
                            {t("processLabel")}
                        </h3>
                        <ol className="mt-4 space-y-3.5">
                            {processSteps.map((step, index) => (
                                <li key={step.title.en} className="flex gap-3">
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-cyber-green/30 font-mono text-[11px] text-cyber-green">
                                        {index + 1}
                                    </span>
                                    <p className="text-[13px] leading-5 text-gray-400">
                                        <span className="font-semibold text-gray-200">{step.title[lang]}.</span>{" "}
                                        {step.description[lang]}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </div>
        </section>
    );
}

export function CallBand() {
    const t = useTranslations("ProjectsPage");

    return (
        <section className="relative pb-20 md:pb-24">
            <div className="mx-auto max-w-6xl px-6">
                <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-2xl border border-cyber-green/25 bg-gradient-to-br from-cyber-green/[0.12] via-dark-card to-dark-card p-6 md:flex-row md:items-center md:justify-between md:p-10">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyber-green/15 blur-3xl"
                    />
                    <div className="relative">
                        <h2 className="text-2xl font-bold text-gray-100 md:text-3xl">{t("ctaTitle")}</h2>
                        <p className="mt-2 max-w-lg text-sm text-gray-400 md:text-base">{t("ctaDesc")}</p>
                    </div>
                    <div className="relative flex flex-wrap gap-3">
                        <CallButton size="lg" />
                        <WhatsAppButton />
                    </div>
                </div>
            </div>
        </section>
    );
}

/** Phones only: a call button that stays in reach while scrolling. */
export function FloatingCallButton() {
    const t = useTranslations("ProjectsPage");
    return (
        <a
            href={telHref}
            onClick={() => analyticsAPI.track("contact_call", PHONE_DISPLAY)}
            aria-label={`${t("callNow")} ${PHONE_DISPLAY}`}
            className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-cyber-green text-dark-bg shadow-xl shadow-cyber-green/30 md:hidden"
        >
            <Phone size={22} strokeWidth={2.2} />
        </a>
    );
}
