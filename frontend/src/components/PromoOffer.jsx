import { INSTAGRAM_URL } from "../lib/social";

/** Current promo creative — shown near registration / booking calendar. */
export function PromoOffer({ className = "" }) {
  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`group block overflow-hidden rounded-[1.35rem] bg-white shadow-[0_12px_40px_-18px_rgba(26,43,86,0.2)] ring-1 ring-sand-200 transition hover:ring-skyyard-300 ${className}`}
    >
      <div className="relative">
        <img
          src="/promo-uodegu-namai.jpg"
          alt="Aktualus Uodegų namų pasiūlymas"
          className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.02] sm:aspect-[16/10] lg:aspect-[4/5]"
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900/80 to-transparent px-4 pb-3.5 pt-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-skyyard-300">Pasiūlymas</p>
          <p className="mt-0.5 text-sm font-semibold text-white">Daugiau Instagram · uodegu.namai.mzk</p>
        </div>
      </div>
    </a>
  );
}
