// /ar/design — old address of the projects page; sends visitors to /ar/projects.

import { redirect } from "next/navigation";

export default async function DesignRedirectAr({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === "string") qs.set(k, v);
  const q = qs.toString();
  redirect(`/ar/projects${q ? `?${q}` : ""}`);
}
