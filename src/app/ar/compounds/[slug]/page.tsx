import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCompoundBySlug } from "@/lib/data";
import { CompoundPage } from "@/components/compound-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = getCompoundBySlug(slug);
  if (!c) return { title: "كمبوند — DealFinder" };
  const name = c.name_ar ?? c.name;
  return {
    title: `${name} — عقارات للبيع | DealFinder`,
    description: `استكشف الوحدات المتاحة في ${name}. قارن الأسعار وخطط السداد واطلب اتصالاً على DealFinder.`,
    alternates: {
      canonical: `/ar/compounds/${c.slug}`,
      languages: {
        en: `/compounds/${c.slug}`,
        ar: `/ar/compounds/${c.slug}`,
        "x-default": `/compounds/${c.slug}`,
      },
    },
  };
}

export default async function CompoundRouteAr({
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
  return <CompoundPage compound={compound} locale="ar" page={page} type={type} phase={phase} editPins={pins === "edit"} />;
}
