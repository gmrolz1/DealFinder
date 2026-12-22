import type { Metadata } from "next";
import { HomePage } from "@/components/home/home-page";

export const metadata: Metadata = {
  title: "DealFinder — سوق العقارات في مصر",
  description:
    "تصفّح الشقق والفيلات والشاليهات من المطورين الموثوقين في جميع أنحاء مصر — أسعار محدثة وخطط سداد ومقارنة المشاريع.",
  alternates: {
    canonical: "/ar",
    languages: { en: "/", ar: "/ar", "x-default": "/" },
  },
};

export default function HomeAr() {
  return <HomePage locale="ar" />;
}
