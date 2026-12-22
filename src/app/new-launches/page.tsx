import { getNewLaunchUnits } from "@/lib/data";
import { PropertyCard } from "@/components/property-card";

export const metadata = { title: "New Launches — DealFinder" };

export default function NewLaunchesPage() {
  const units = getNewLaunchUnits(48);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-[34px] font-black tracking-[-0.03em] text-ink sm:text-[48px]">
        New Launches
      </h1>
      <p className="mt-1.5 text-[15px] text-slate">
        The latest primary releases from developers across Egypt
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {units.map((u) => (
          <PropertyCard key={u.nawy_id} unit={u} />
        ))}
      </div>
    </div>
  );
}
