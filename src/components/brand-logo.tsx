// DealFinder logo: the two-slab mark beside the DEAL | FINDER wordmark.
// `tone` is the colour of the logo itself: "ink" on light surfaces,
// "paper" on dark ones.

export function BrandLogo({
  tone = "ink",
  className = "",
}: {
  tone?: "ink" | "paper";
  className?: string;
}) {
  const ink = tone === "ink";
  return (
    <span
      dir="ltr"
      className={`inline-flex items-center text-[19px] font-black uppercase leading-none tracking-[0.01em] ${
        ink ? "text-[#141414]" : "text-white"
      } ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={ink ? "/logo-mark.png" : "/logo-mark-white.png"}
        alt=""
        className="me-2.5 h-[26px] w-auto"
      />
      <span
        className={`rounded-[6px] px-2 py-[3px] ${
          ink ? "bg-[#141414] text-white" : "bg-white text-[#141414]"
        }`}
      >
        Deal
      </span>
      <span className="ps-1.5">Finder</span>
    </span>
  );
}
