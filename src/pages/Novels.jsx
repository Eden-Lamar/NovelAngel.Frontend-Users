import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { Link, useSearchParams } from "react-router-dom";
import { capitalize, startCase } from "lodash";
import { Input } from "@heroui/input";
import { Chip } from "@heroui/chip";
import { Pagination } from "@heroui/pagination";
import { Skeleton } from "@heroui/skeleton";
import { Button } from "@heroui/button";
import { FaHeart, FaRegEye } from "react-icons/fa";
import { CiSearch } from "react-icons/ci";
import { BiBookContent } from "react-icons/bi";
import { getCountryFlagCode } from "../helperFunction";

const categories = ["BL", "GL", "BG", "No CP"];
const tags = [
  "Action", "Adventure", "Comedy", "Drama", "Romance", "Sci-fi",
  "Horror", "Thriller", "Revenge", "Female Protagonist", "Fantasy", "Male Protagonist",
  "Historical", "Mystery", "Supernatural", "Mature",
];
const statuses = [["", "All"], ["ongoing", "Ongoing"], ["completed", "Completed"]];
const grid = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-7";

const pill = (active) =>
  `shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
    active ? "bg-foreground text-background" : "bg-content2 text-default-600 hover:bg-content3"
  }`;

function Novels() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [filters, setFilters] = useState(() =>
    [searchParams.get("category"), ...(searchParams.get("tags")?.split(",") || [])].filter(Boolean)
  );
  const [page, setPage] = useState(parseInt(searchParams.get("page")) || 1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const hasFilters = Boolean(keyword || status || filters.length);

  useEffect(() => {
    let ignore = false; // drop out-of-date responses while typing

    const fetchBooks = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (keyword) params.append("keyword", keyword);
        if (status) params.append("status", status);
        const category = filters.find((f) => categories.includes(f));
        const selectedTags = filters.filter((f) => tags.includes(f));
        if (category) params.append("category", encodeURIComponent(category));
        if (selectedTags.length) params.append("tags", selectedTags.join(","));
        params.append("page", page);
        params.append("limit", 12);

        const url = keyword || status || filters.length ? "/books/search" : "/books";
        const { data } = await api.get(`${url}?${params}`);
        if (ignore) return;
        if (data.status === "success") {
          setBooks(data.data);
          setTotalPages(data.pagination.totalPages);
          setTotal(data.pagination.total);
        }
        setError(null);
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || "Failed to fetch books");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchBooks();
    return () => {
      ignore = true;
    };
  }, [keyword, status, filters, page]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (status) params.set("status", status);
    if (page > 1) params.set("page", page);
    const category = filters.find((f) => categories.includes(f));
    const selectedTags = filters.filter((f) => tags.includes(f));
    if (category) params.set("category", category);
    if (selectedTags.length) params.set("tags", selectedTags.join(","));
    setSearchParams(params);
  }, [keyword, status, filters, page, setSearchParams]);

  // Only one category at a time; tags stack
  const toggleFilter = (filter) => {
    setFilters((prev) => {
      if (prev.includes(filter)) return prev.filter((f) => f !== filter);
      const rest = categories.includes(filter) ? prev.filter((f) => !categories.includes(f)) : prev;
      return [...rest, filter];
    });
    setPage(1);
  };

  const clearFilters = () => {
    setKeyword("");
    setStatus("");
    setFilters([]);
    setPage(1);
  };

  const changePage = (next) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <header className="mb-6">
        <h1 className="font-erica font-normal text-4xl md:text-5xl tracking-wide">Find your next obsession</h1>
        <p className="mt-2 text-default-500">{total.toLocaleString()} stories</p>
      </header>

      <Input
        aria-label="Search by title or author"
        placeholder="Search by title or author"
        value={keyword}
        onValueChange={(value) => {
          setKeyword(value);
          setPage(1);
        }}
        startContent={<CiSearch className="text-2xl" />}
        radius="full"
        className="max-w-xl"
        classNames={{ input: "text-base", inputWrapper: "h-12" }}
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {statuses.map(([value, label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={`${pill(status === value)} cursor-pointer`}
          >
            {label}
          </button>
        ))}
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="px-2 text-sm font-semibold text-danger">
            Clear all
          </button>
        )}
      </div>

      {/* Swipe on mobile, wraps on desktop */}
      <div className="mt-3 mb-8 flex gap-2 overflow-x-auto md:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[...categories, ...tags].map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={filters.includes(filter)}
            onClick={() => toggleFilter(filter)}
            className={`${pill(filters.includes(filter))} cursor-pointer`}
          >
            {filter}
          </button>
        ))}
      </div>

      {error && <p className="mb-6 rounded-xl bg-danger/10 p-4 text-danger">{error}</p>}

      {loading ? (
        <div className={grid}>
          {[...Array(12)].map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] rounded-xl" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="py-20 text-center">
          <h2 className="text-2xl font-bold">No novels found</h2>
          <p className="mt-2 mb-5 text-default-500">Try a different search or fewer filters.</p>
          <Button onPress={clearFilters} radius="full" className="bg-gold text-black font-bold">
            Clear filters
          </Button>
        </div>
      ) : (
        <div className={grid}>
          {books.map((book) => (
            <Link key={book._id} to={`/book/${book.slug || book._id}`} className="group relative min-w-0">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-content2 shadow-md">
                <img
                  src={book.bookImage}
                  alt={book.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <Chip
                  size="sm"
                  color={book.status === "ongoing" ? "warning" : "success"}
                  variant="flat"
                  classNames={{
                    base: "absolute top-2 left-2 uppercase text-[10px] bg-black/60 backdrop-blur-md",
                    content: book.status === "ongoing" ? "text-yellow-500" : "text-green-500",
                  }}
                >
                  {book.status}
                </Chip>
                {book.country && (
                  <img
                    src={`https://hatscripts.github.io/circle-flags/flags/${getCountryFlagCode(book.country)}.svg`}
                    alt={`${book.country} flag`}
                    className="absolute right-2 top-2 h-6 w-6 rounded-full shadow"
                    onError={(e) => {
                      e.currentTarget.src = "https://hatscripts.github.io/circle-flags/flags/un.svg";
                    }}
                  />
                )}
              </div>
              <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug group-hover:text-gold">
                {startCase(book.title)}
              </h3>
              {/* Touch screens have no hover, so show a short preview */}
              <p className="mt-1 line-clamp-2 text-xs text-default-500 [@media(hover:hover)]:hidden">
                {capitalize(book.description)}
              </p>
              {book.tags?.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {book.tags.slice(0, 2).map((tag) => (
                    <Chip key={tag} size="sm" color="primary" variant="flat">
                      {capitalize(tag)}
                    </Chip>
                  ))}
                  {book.tags.length > 2 && (
                    <Chip size="sm" color="primary" variant="flat">
                      +{book.tags.length - 2}
                    </Chip>
                  )}
                </div>
              )}
              <p className="mt-1 flex gap-3 text-xs text-default-500">
                <span className="flex items-center gap-1"><FaRegEye />{book.views || 0}</span>
                <span className="flex items-center gap-1"><FaHeart className="text-gold" />{book.likeCount || 0}</span>
                <span className="flex items-center gap-1"><BiBookContent />{book.chapters?.length || 0}</span>
              </p>

              {/* Hover / keyboard-focus pop-up */}
              <div className="pointer-events-none invisible absolute -inset-x-2 -top-2 bottom-0 z-20 hidden flex-col overflow-hidden rounded-2xl border border-gold/50 bg-content1 p-4 opacity-0 shadow-2xl translate-y-2 scale-95 transition-all duration-200 [@media(hover:hover)]:flex group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-hover:delay-200 group-focus-visible:visible group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100">
                <p className="line-clamp-2 text-sm font-bold text-gold">{startCase(book.title)}</p>
                <p className="mt-2 line-clamp-[9] text-xs leading-relaxed text-default-600">
                  {capitalize(book.description)}
                </p>
                <p className="mt-auto truncate pt-2 text-xs font-semibold text-cyan-500">
                  {book.tags?.slice(0, 3).map((tag) => capitalize(tag)).join(", ")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && totalPages > 1 && (
        <div className="mt-10 flex justify-center">
          <Pagination total={totalPages} page={page} onChange={changePage} showControls color="primary" />
        </div>
      )}
    </div>
  );
}

export default Novels;