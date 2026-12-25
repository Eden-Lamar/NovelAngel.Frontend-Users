import { useId } from "react";
import { Link } from "react-router-dom";
import { Chip } from "@heroui/chip";
import { capitalize } from "lodash";
import HorizontalScrollContainer from "./HorizontalScrollContainer";
import BookHoverCard from "./BookHoverCard";
import SkeletonBookCard from "./SkeletonBookCard";
import ViewMoreButton from "./ViewMoreButton";
import { getCountryFlagCode } from "../helperFunction";

export const sectionClass = "mx-auto w-full max-w-7xl px-4 py-4 md:px-10 md:py-6";

// Pass an emoji (shown after the title) or an icon component with its own colour classes
export function SectionHeader({ title, emoji, icon, iconClass = "text-gold", action }) {
  const Icon = icon;
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="flex items-center gap-2.5 font-erica font-normal text-2xl tracking-wide md:text-3xl">
        {Icon && <Icon className={`shrink-0 ${iconClass}`} />}
        {title}
        {emoji && <span>{emoji}</span>}
      </h2>
      {action}
    </div>
  );
}

// Big outlined rank number with a cyan shimmer that sweeps left to right
function RankNumber({ rank }) {
  const id = useId().replace(/:/g, "");
  const text = String(rank);
  const width = text.length > 1 ? 190 : 100;
  const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} 150`}
      className="mb-10 -mr-6 h-28 w-auto shrink-0 select-none overflow-visible font-erica md:h-36"
    >
      <defs>
        <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
          <feOffset dx="0" dy="0" result="blur" />
          <feFlood floodColor="rgba(6, 182, 212, 0.8)" />
          <feComposite in2="blur" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <linearGradient id={`frost-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.1)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.3)" />
        </linearGradient>

        <linearGradient id={`shine-${id}`} x1="0%" y1="0%" x2="200%" y2="0%">
          <stop offset="0%" stopColor="#0891b2" />
          <stop offset="35%" stopColor="#06b6d4" />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0891b2" />
          {!reduceMotion && (
            <animateTransform attributeName="gradientTransform" type="translate" from="-1 0" to="1 0" dur="3s" repeatCount="indefinite" />
          )}
        </linearGradient>
      </defs>

      {/* Frosted fill */}
      <text x="50%" y="50%" dy=".35em" textAnchor="middle" fontSize="120" fill={`url(#frost-${id})`} opacity="0.9">
        {text}
      </text>
      {/* Shimmering outline with neon glow */}
      <text
        x="50%"
        y="50%"
        dy=".35em"
        textAnchor="middle"
        fontSize="120"
        fill="none"
        stroke={`url(#shine-${id})`}
        strokeWidth="4"
        strokeLinejoin="round"
        filter={`url(#glow-${id})`}
      >
        {text}
      </text>
    </svg>
  );
}

function BookCard({ book, rank }) {
  const card = (
    <div className="relative w-[140px] md:w-[200px]">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-content2 shadow-md ring-1 ring-black/5 transition-all duration-300 md:group-hover:-translate-y-1 md:group-hover:shadow-xl md:group-hover:shadow-cyan-500/30">
        <img src={book.bookImage} alt={book.title} decoding="async" loading="lazy" draggable={false} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/30" />

        {book.status && (
          <Chip
            size="sm"
            color={book.status === "ongoing" ? "warning" : "success"}
            variant="flat"
            classNames={{
              base: "absolute top-2 left-2 uppercase text-[10px] backdrop-blur-md",
              content: book.status === "ongoing" ? "text-yellow-500" : "text-green-500",
            }}
          >
            {book.status}
          </Chip>
        )}
        {book.country && (
          <img
            src={`https://hatscripts.github.io/circle-flags/flags/${getCountryFlagCode(book.country)}.svg`}
            alt={`${book.country} flag`}
            draggable={false}
            className="absolute right-2 top-2 h-6 w-6 rounded-full shadow"
            onError={(e) => (e.currentTarget.src = "https://hatscripts.github.io/circle-flags/flags/un.svg")}
          />
        )}

        {/* Description pop-up on desktop hover (pure CSS, no state) */}
        <div className="hidden md:group-hover:block">
          <BookHoverCard book={book} />
        </div>
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-gold md:text-base">
        {capitalize(book.title)}
      </h3>
    </div>
  );

  return (
    <Link to={`/book/${book.slug || book._id}`} draggable={false} className="group flex items-end">
      {rank && <RankNumber rank={rank} />}
      {card}
    </Link>
  );
}

/**
 * One horizontal shelf of books.
 * ranked: shows big 1-10 numbers beside the covers
 * viewMore: props for ViewMoreButton, e.g. { category: "BL" }
 */
export default function BookShelf({ title, emoji, books = [], loading, ranked = false, viewMore, limit = 10 }) {
  if (!loading && books.length === 0) return null;

  return (
    <section className={sectionClass}>
      <SectionHeader title={title} emoji={emoji} action={viewMore && <ViewMoreButton {...viewMore} />} />

      {loading ? (
        <div className="flex gap-4 overflow-hidden pb-8 pt-4">
          {[...Array(6)].map((_, i) => (
            <SkeletonBookCard key={i} index={i} />
          ))}
        </div>
      ) : (
        <HorizontalScrollContainer gap={ranked ? "gap-8 md:gap-12" : "gap-3 md:gap-5"}>
          {books.slice(0, limit).map((book, i) => (
            <BookCard key={book._id} book={book} rank={ranked ? i + 1 : null} />
          ))}
        </HorizontalScrollContainer>
      )}
    </section>
  );
}