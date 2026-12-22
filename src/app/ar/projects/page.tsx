// /ar/projects — every project from the live inventory: cards, map and a side
// panel per project. ?view=map opens the map, ?project=<slug> opens a panel.

import type { Metadata } from "next";
import { getDesignData } from "@/lib/design-projects";
import { DesignExplorer } from "@/components/design/design-explorer";

export const metadata: Metadata = {
  title: "المشاريع · DealFinder",
  robots: { index: false, follow: false },
  alternates: { languages: { en: "/projects", ar: "/ar/projects" } },
};

export default async function ProjectsPageAr({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; project?: string }>;
}) {
  const { view, project } = await searchParams;
  const data = getDesignData();
  return (
    <DesignExplorer
      projects={data.projects}
      updatedAt={data.updatedAt}
      locale="ar"
      initialView={view === "map" ? "map" : "cards"}
      initialSlug={project}
    />
  );
}
