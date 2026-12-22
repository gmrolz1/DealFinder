import { notFound } from "next/navigation";
import { getCompoundBySlug } from "@/lib/data";
import { CompoundPage } from "@/components/compound-page";

export default async function CompoundRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; type?: string; phase?: string; pins?: string }>;
}) {
  const { slug } = await params;
  const { page, type, phase, pins } = await searchParams;
  const compound = getCompoundBySlug(slug);
  if (!compound) notFound();
  return <CompoundPage compound={compound} locale="en" page={page} type={type} phase={phase} editPins={pins === "edit"} />;
}
