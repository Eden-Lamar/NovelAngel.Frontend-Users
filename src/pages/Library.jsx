import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { startCase } from "lodash";
import { Button } from "@heroui/button";
import { Progress } from "@heroui/progress";
import { Skeleton } from "@heroui/skeleton";
import { FaBookmark, FaPlay, FaRedoAlt } from "react-icons/fa";
import { RiBook2Line } from "react-icons/ri";
import api from "../api/axiosInstance";
import { useAuth } from "../context/useAuth";
import AlertMessage from "../components/AlertMessage";

const panel = "rounded-3xl border border-divider bg-content1 shadow-sm";
const PAGE_SIZE = 20;

// Falls back to a single page if the API doesn't send pagination
const readPagination = (res, count) => ({
  total: res.data.pagination?.total ?? count,
  totalPages: res.data.pagination?.totalPages ?? 1,
});

function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-10 flex items-center justify-center gap-3">
      <Button size="sm" radius="full" variant="bordered" isDisabled={page <= 1} onPress={() => onChange(page - 1)}>
        Previous
      </Button>
      <span className="text-xs tabular-nums text-default-500">
        Page {page} of {totalPages}
      </span>
      <Button size="sm" radius="full" variant="bordered" isDisabled={page >= totalPages} onPress={() => onChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}

function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-divider bg-content2 text-3xl text-default-400">
        {icon}
      </div>
      <h3 className="mb-1 text-xl font-bold">{title}</h3>
      <p className="mb-6 max-w-xs text-sm text-default-500">{description}</p>
      <Button as={Link} to="/novels" radius="full" className="bg-gold font-bold text-black" startContent={<RiBook2Line />}>
        Browse novels
      </Button>
    </div>
  );
}

function Library() {
  const { auth } = useAuth();
  const [activeTab, setActiveTab] = useState("continue");
  const [continueReading, setContinueReading] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [continuePage, setContinuePage] = useState(1);
  const [bookmarkPage, setBookmarkPage] = useState(1);
  const [continueMeta, setContinueMeta] = useState({ total: 0, totalPages: 1 });
  const [bookmarkMeta, setBookmarkMeta] = useState({ total: 0, totalPages: 1 });
  const [continueLoading, setContinueLoading] = useState(true);
  const [bookmarkLoading, setBookmarkLoading] = useState(true);
  const [error, setError] = useState(null);

  // Each list loads its own page, so changing one page doesn't reload the other
  useEffect(() => {
    if (!auth?.token) return;
    const load = async () => {
      setContinueLoading(true);
      try {
        const res = await api.get(`/user/continue-reading?page=${continuePage}&limit=${PAGE_SIZE}`);
        const items = res.data.data || [];
        setContinueReading(items);
        setContinueMeta(readPagination(res, items.length));
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load library data");
        console.error("Error fetching continue reading:", err);
      } finally {
        setContinueLoading(false);
      }
    };
    load();
  }, [auth?.token, continuePage]);

  useEffect(() => {
    if (!auth?.token) return;
    const load = async () => {
      setBookmarkLoading(true);
      try {
        const res = await api.get(`/user/bookmarks?page=${bookmarkPage}&limit=${PAGE_SIZE}`);
        const items = res.data.data || [];
        setBookmarks(items);
        setBookmarkMeta(readPagination(res, items.length));
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load library data");
        console.error("Error fetching bookmarks:", err);
      } finally {
        setBookmarkLoading(false);
      }
    };
    load();
  }, [auth?.token, bookmarkPage]);

  const changePage = (setter) => (page) => {
    setter(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Progress percentage, never above 100
  const calculateProgress = (lastChapterNum, totalChapters) => {
    if (!totalChapters) return 0;
    return Math.min(100, Math.round((lastChapterNum / totalChapters) * 100));
  };

  const tabs = [
    { id: "continue", label: "Continue Reading", icon: <FaPlay />, count: continueMeta.total, loading: continueLoading },
    { id: "bookmarks", label: "Bookmarks", icon: <FaBookmark />, count: bookmarkMeta.total, loading: bookmarkLoading },
  ];

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 py-8 md:px-10">
      {/* Header */}
      <header className="mb-6">
        <h1 className="font-erica text-3xl font-normal tracking-wide md:text-5xl">My Library</h1>
        <p className="mt-1 text-sm text-default-500">Pick up where you left off.</p>
      </header>

      {error && <AlertMessage message={error} onClose={() => setError(null)} />}

      {/* Tabs */}
      <div role="tablist" aria-label="Library sections" className="mb-8 grid grid-cols-2 gap-1 rounded-full border border-divider bg-content2 p-1 sm:inline-grid sm:w-[26rem]">
        {tabs.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center cursor-pointer justify-center gap-2 rounded-full py-2 text-sm font-semibold transition-colors ${
                selected ? "bg-gold text-black shadow" : "text-default-500 hover:text-foreground"
              }`}
            >
              <span className="text-xs">{tab.icon}</span>
              {tab.label}
              {!tab.loading && tab.count > 0 && (
                <span className={`rounded-full px-2 text-xs tabular-nums ${selected ? "bg-black/15" : "bg-default-200"}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Continue reading */}
      {activeTab === "continue" &&
        (continueLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-40 w-full rounded-3xl" />
            ))}
          </div>
        ) : continueReading.length > 0 ? (
          <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {continueReading.map((item) => {
              const progress = calculateProgress(item.lastChapter?.number, item.totalChapters);
              const bookPath = `/book/${item.slug || item.bookId}`;
              const finished = progress >= 100;
              return (
                <article key={item.bookId} className={`${panel} group flex gap-4 p-4 transition-all hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-lg`}>
                  <Link to={bookPath} className="shrink-0">
                    <img
                      src={item.bookImage}
                      alt={item.bookTitle}
                      decoding="async"
                      loading="lazy"
                      className="h-32 w-24 rounded-2xl object-cover shadow-md"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link to={bookPath} className="transition-colors hover:text-gold">
                      <h3 className="line-clamp-1 text-base font-bold">{startCase(item.bookTitle)}</h3>
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-sm text-default-500">
                      <span className="font-semibold text-gold">Ch. {item.lastChapter?.number}</span>
                      {item.lastChapter?.title ? ` · ${startCase(item.lastChapter.title)}` : ""}
                    </p>

                    <div className="mt-auto space-y-1.5 pt-3">
                      <Progress
                        value={progress}
                        size="sm"
                        aria-label={`Reading progress for ${item.bookTitle}`}
                        classNames={{ indicator: "bg-gradient-to-r from-gold to-cyan-500" }}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs tabular-nums text-default-500">
                          {item.lastChapter?.number} / {item.totalChapters} · {progress}%
                        </span>
                        <Button
                          as={Link}
                          to={`${bookPath}/chapter/${finished ? 1 : item.lastChapter?.number}`}
                          size="sm"
                          radius="full"
                          className="bg-gold font-bold text-black"
                          startContent={finished ? <FaRedoAlt className="text-[10px]" /> : <FaPlay className="text-[10px]" />}
                        >
                          {finished ? "Read again" : "Resume"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <Pager page={continuePage} totalPages={continueMeta.totalPages} onChange={changePage(setContinuePage)} />
          </>
        ) : (
          <EmptyState icon={<FaPlay />} title="No books in progress" description="Start reading a novel and it will show up here." />
        ))}

      {/* Bookmarks */}
      {activeTab === "bookmarks" &&
        (bookmarkLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
                <Skeleton className="h-4 w-3/4 rounded-full" />
              </div>
            ))}
          </div>
        ) : bookmarks.length > 0 ? (
          <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {bookmarks.map((book) => (
              <Link key={book._id} to={`/book/${book.slug || book._id}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-content2 shadow-md ring-1 ring-black/5 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                  <img
                    src={book.bookImage}
                    alt={book.title}
                    decoding="async"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent" />
                  <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-cyan-400 backdrop-blur">
                    <FaBookmark className="text-xs" />
                  </span>
                </div>
                <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-gold">
                  {startCase(book.title)}
                </h3>
              </Link>
            ))}
          </div>
          <Pager page={bookmarkPage} totalPages={bookmarkMeta.totalPages} onChange={changePage(setBookmarkPage)} />
          </>
        ) : (
          <EmptyState icon={<FaBookmark />} title="No bookmarks yet" description="Bookmark novels you love to find them quickly." />
        ))}
    </div>
  );
}

export default Library;