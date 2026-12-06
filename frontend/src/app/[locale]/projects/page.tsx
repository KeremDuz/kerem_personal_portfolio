import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Header from "@/components/Header";
import ClientEffects from "@/components/ClientEffects";
import WorkShowcase from "@/components/WorkShowcase";
import Footer from "@/components/Footer";
import { CallBand, FloatingCallButton, ServicesSection, WorkHero } from "@/components/WorkSections";
import type { Project } from "@/lib/api";
import { fetchPublicList } from "@/lib/serverApi";

export const revalidate = 300;

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "ProjectsPage" });

    return {
        title: { absolute: t("metaTitle") },
        description: t("metaDesc"),
        alternates: {
            canonical: `/${locale}/projects`,
            languages: {
                "tr-TR": "/tr/projects",
                "en-US": "/en/projects",
                "x-default": "/tr/projects",
            },
        },
        openGraph: {
            title: t("metaTitle"),
            description: t("metaDesc"),
            url: `/${locale}/projects`,
        },
    };
}

/** Work page: the work first (client sites and my projects, behind tabs), then
 *  what I offer and how to call me. */
export default async function ProjectsPage({ params }: PageProps) {
    const { locale } = await params;
    setRequestLocale(locale);
    const initialProjects = await fetchPublicList<Project>("/projects");

    return (
        <main className="min-h-screen bg-dark-bg">
            <ClientEffects />
            <Header />

            <WorkHero />
            <WorkShowcase initialProjects={initialProjects} />
            <ServicesSection />
            <CallBand />
            <FloatingCallButton />
            <Footer />
        </main>
    );
}
