import type { Metadata } from "next";
import { AreasIndex } from "@/components/areas-index";

export const metadata: Metadata = {
  title: "المناطق — DealFinder",
  description: "تصفّح أبرز المناطق العقارية في مصر — التجمع، الشيخ زايد، الساحل الشمالي، رأس الحكمة والمزيد.",
  alternates: {
    canonical: "/ar/areas",
    languages: { en: "/areas", ar: "/ar/areas", "x-default": "/areas" },
  },
};

export default function AreasPageAr() {
  return <AreasIndex locale="ar" />;
}
