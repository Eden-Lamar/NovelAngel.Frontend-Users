import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import { GiCrystalBall } from "react-icons/gi";
import { Chip } from "@heroui/chip";
import { Skeleton } from "@heroui/skeleton";
import api from "../api/axiosInstance";

const CARD_WIDTH = "w-[140px] sm:w-[160px] md:w-[180px]";

function BookRecommendations() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const rowRef = useRef(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        const res = await api.get("/books/recommendations");
        setBooks(res.data.data || []);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load recommendations");
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  // Desktop arrows: scroll by roughly one screenful of covers
  const scrollRow = (direction) => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: "smooth" });
  };

  if (loading) {
    return (
      <section className="mt-10" aria-busy="true" aria-label="Loading recommendations">
        <Skeleton className="mb-3 h-6 w-48 rounded-full" />
        <div className="scrollbar-hide flex gap-4 overflow-x-auto px-3 py-4">
          {Array(6)
            .fill(0)
            .map((_, i) => (
              <div key={i} className={`${CARD_WIDTH} shrink-0`}>
                <Skeleton className="aspect-[2/3] w-full rounded-2xl" />
                <Skeleton className="mt-3 h-3.5 w-4/5 rounded-full" />
                <Skeleton className="mt-2 h-3.5 w-3/5 rounded-full" />
              </div>
            ))}
        </div>
      </section>
    );
  }

  if (error) {
    return <p className="mt-6 text-center text-red-500">{error}</p>;
  }

  if (!books.length) {
    return <p className="mt-6 text-center text-gray-500">No recommendations</p>;
  }

  return (
    <section className="mt-10" aria-labelledby="recommendations-heading">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-3">
          <span className="h-6 w-1 rounded-full bg-gold" aria-hidden="true" />
          <h2
            id="recommendations-heading"
            className="flex gap-2 text-lg font-bold text-gray-900 dark:text-gray-100 md:text-xl"
          >
            You might also like <span aria-hidden="true"><GiCrystalBall className="text-purple-400 text-2xl" /></span>
          </h2>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollRow(-1)}
            aria-label="Scroll recommendations left"
            className="grid h-9 w-9 place-items-center cursor-pointer rounded-full border border-gray-300 text-gray-600 transition-colors hover:border-gold/60 hover:text-gold dark:border-white/15 dark:text-gray-300"
          >
            <IoChevronBack />
          </button>
          <button
            type="button"
            onClick={() => scrollRow(1)}
            aria-label="Scroll recommendations right"
            className="grid h-9 w-9 place-items-center cursor-pointer rounded-full border border-gray-300 text-gray-600 transition-colors hover:border-gold/60 hover:text-gold dark:border-white/15 dark:text-gray-300"
          >
            <IoChevronForward />
          </button>
        </div>
      </div>

      {/* Covers: padded so hover lift and glow aren't clipped at the edges */}
      <div
        ref={rowRef}
        className="scrollbar-hide flex snap-x snap-mandatory scroll-pl-3 gap-4 overflow-x-auto px-3 py-5"
      >
        {books.map((book) => (
          <Link
            key={book._id}
            to={`/book/${book.slug || book._id}`}
            className={`group block ${CARD_WIDTH} shrink-0 snap-start`}
          >
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl bg-gray-200 shadow-md ring-1 ring-black/5 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_8px_24px_rgba(228,136,62,0.25)] group-hover:ring-gold/20 dark:bg-white/5 dark:ring-white/10">
              <img
                src={book.bookImage}
                alt={book.title}
                decoding="async"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Soft top shade so the badge always reads */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-transparent" />

              {/* Status badge */}
              {book.status && (
                <Chip
                  color={book.status === "ongoing" ? "warning" : "success"}
                  variant="flat"
                  size="sm"
                  classNames={{
                    base: "absolute left-2 top-2 z-10 text-[10px] uppercase backdrop-blur-md",
                    content: book.status === "ongoing" ? "text-yellow-500" : "text-green-500",
                  }}
                >
                  {book.status}
                </Chip>
              )}
            </div>

            <h3
              title={book.title}
              className="mt-3 line-clamp-2 px-1 text-sm font-semibold capitalize leading-snug text-gray-800 transition-colors duration-300 group-hover:text-gold dark:text-gray-300 dark:group-hover:text-gold"
            >
              {book.title}
            </h3>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default BookRecommendations;