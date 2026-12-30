import { useState, useEffect, useRef } from "react";
import api from "../api/axiosInstance";
import { startCase } from "lodash";
import { useParams, Link, useNavigate } from "react-router-dom";
import { FaHeart, FaRegHeart, FaRegEye, FaBookOpen, FaLock, FaLockOpen, FaPlay, FaRedoAlt, FaBookmark, FaRegBookmark } from "react-icons/fa";
import { IoIosShareAlt } from "react-icons/io";
import { GiTwoCoins } from "react-icons/gi";
import { GrDownload } from "react-icons/gr";
import { PiSortAscendingBold, PiSortDescendingBold } from "react-icons/pi";
import { MdNotificationsActive, MdNotificationsNone } from "react-icons/md";
import { Button } from "@heroui/button";
import { Skeleton } from "@heroui/skeleton";
import AlertMessage from "../components/AlertMessage";
import BookComments from "../components/BookComments";
import BookRecommendations from "../components/BookRecommendations";
import { useAuth } from "../context/useAuth";
import "animate.css";
import { getCountryFlagCode } from "../helperFunction";

const TABS = [
  ["chapters", "Chapters"],
  ["comments", "Comments"],
  ["details", "Details"],
];
const CHAPTERS_PER_PAGE = 30;

function ActionButton({ icon, label, active, activeClass = "text-gold", disabled, onClick, iconClass = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex w-16 flex-col items-center gap-1 text-xs transition-colors disabled:opacity-40 cursor-pointer ${
        active ? activeClass : "text-default-500 hover:text-foreground"
      }`}
    >
      <span className={`text-2xl ${iconClass}`}>{icon}</span>
      {label}
    </button>
  );
}

function BookDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { auth, isAuthenticated } = useAuth();
  const isAdminUser = auth?.user?.role === "admin";

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("chapters");
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isSubscribedToAlerts, setIsSubscribedToAlerts] = useState(false);
  const [isTogglingAlert, setIsTogglingAlert] = useState(false);
  const [justActivatedBell, setJustActivatedBell] = useState(false);
  const [lastReadChapter, setLastReadChapter] = useState(null);
  const [isSortDesc, setIsSortDesc] = useState(true);
  const [visibleCount, setVisibleCount] = useState(CHAPTERS_PER_PAGE);
  const [showFloatingButton, setShowFloatingButton] = useState(false);
  const playButtonRef = useRef(null);

  useEffect(() => {
    const fetchBookData = async () => {
      setLoading(true);
      setLastReadChapter(null);
      setIsSubscribedToAlerts(false);
      try {
        const bookRes = await api.get(`/books/${slug}`);
        const fetchedBook = bookRes.data.data;

        // Old ID links redirect to the slug URL
        if (fetchedBook.slug && slug !== fetchedBook.slug) {
          navigate(`/book/${fetchedBook.slug}`, { replace: true });
          return;
        }
        setBook(fetchedBook);
        const bookId = fetchedBook._id;

        if (isAuthenticated) {
          const [likeRes, bookmarkRes, progressRes, notificationRes] = await Promise.allSettled([
            api.get(`/books/${bookId}/like-status`),
            api.get(`/books/${bookId}/bookmark-status`),
            api.get("/user/continue-reading"),
            api.get(`/books/${bookId}/notifications`),
          ]);
          if (likeRes.status === "fulfilled") setIsLiked(likeRes.value.data.isLiked);
          if (bookmarkRes.status === "fulfilled") setIsBookmarked(bookmarkRes.value.data.isBookmarked);
          if (progressRes.status === "fulfilled") {
            const current = (progressRes.value.data.data || []).find((item) => item.bookId === bookId);
            if (current?.lastChapter) setLastReadChapter(current.lastChapter);
          }
          if (notificationRes.status === "fulfilled") {
            setIsSubscribedToAlerts(Boolean(notificationRes.value.data?.data?.isReceivingAlerts));
          }
        }
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load book details.");
      } finally {
        setLoading(false);
      }
    };
    fetchBookData();
  }, [slug, isAuthenticated, navigate]);

  // Floating "Read" button appears on mobile once the main one scrolls away
  useEffect(() => {
     const button = playButtonRef.current;
    if (loading || !button) return;
    const observer = new IntersectionObserver(([entry]) => setShowFloatingButton(!entry.isIntersecting), { threshold: 0 });
    observer.observe(button);
    return () => observer.disconnect();
  }, [book, loading]);

  useEffect(() => {
    if (loading) document.title = "Loading Book… | Novel Angel";
    else if (book?.title) document.title = `${startCase(book.title)} | Novel Angel`;
    else document.title = "Book Not Found | Novel Angel";
  }, [loading, book?.title]);

  const handleToggleLike = async () => {
    if (!isAuthenticated) return setError("Please log in to like this book.");
    const prevLiked = isLiked;
    const prevCount = book.likeCount || 0;
    setIsLiked(!prevLiked);
    setBook((prev) => ({ ...prev, likeCount: prevCount + (prevLiked ? -1 : 1) }));
    try {
      await api.post(`/books/${book._id}/toggle-like`);
    } catch (err) {
      setIsLiked(prevLiked);
      setBook((prev) => ({ ...prev, likeCount: prevCount }));
      setError(err.response?.data?.message || "Unable to like this book.");
    }
  };

  const handleToggleBookmark = async () => {
    if (!isAuthenticated) return setError("Please log in to bookmark this book.");
    const prev = isBookmarked;
    setIsBookmarked(!prev);
    try {
      await api.post(`/books/${book._id}/toggle-bookmark`);
    } catch (err) {
      setIsBookmarked(prev);
      setError(err.response?.data?.message || "Unable to bookmark this book.");
    }
  };

  const handleToggleNotifications = async () => {
    if (!isAuthenticated) return setError("Please log in to manage chapter email alerts.");
    if (isAdminUser) return setError("Admin accounts do not receive reader chapter alerts.");
    if (isTogglingAlert) return;
    const prev = isSubscribedToAlerts;
    setIsSubscribedToAlerts(!prev);
    setJustActivatedBell(!prev);
    setIsTogglingAlert(true);
    try {
      const res = await api.patch(`/books/${book._id}/notifications`, { subscribe: !prev });
      setIsSubscribedToAlerts(Boolean(res.data?.data?.isReceivingAlerts));
    } catch (err) {
      setIsSubscribedToAlerts(prev);
      setError(err.response?.data?.message || "Unable to update notification settings.");
    } finally {
      setIsTogglingAlert(false);
    }
  };

  const handleShare = async () => {
    const shareData = { title: book.title, text: `Check out this novel: ${book.title}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(shareData.url);
        setError("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const chapters = book?.chapters || [];
  const chapterNumbers = chapters.map((ch) => ch.chapterNo);
  const firstChapterNo = chapterNumbers.length ? Math.min(...chapterNumbers) : 1;
  const lastChapterNo = chapterNumbers.length ? Math.max(...chapterNumbers) : 1;
  // Reader has reached the final chapter: offer to start over
  const hasFinished = Boolean(lastReadChapter) && lastReadChapter.number >= lastChapterNo;

  const getReadLink = () => {
    const target = book?.slug || book?._id;
    if (hasFinished) return `/book/${target}/chapter/${firstChapterNo}`;
    if (lastReadChapter) return `/book/${target}/chapter/${lastReadChapter.number}`;
    return `/book/${target}/chapter/${firstChapterNo}`;
  };

  const freeCount = chapters.filter((ch) => ch.isLocked === false).length;
  const sortedChapters = [...chapters].sort((a, b) => (isSortDesc ? b.chapterNo - a.chapterNo : a.chapterNo - b.chapterNo));
  const readLabel = hasFinished ? "Read again" : lastReadChapter ? `Continue Ch. ${lastReadChapter.number}` : "Start reading";
  const readIcon = hasFinished ? <FaRedoAlt /> : lastReadChapter ? <FaPlay /> : <FaBookOpen />;

  return (
    <div className="relative isolate">
      {error && <AlertMessage message={error} onClose={() => setError(null)} />}

      {/* Blurred cover as backdrop */}
      {book && (
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[32rem] overflow-hidden">
          <img src={book.bookImage} alt="" className="h-full w-full scale-125 object-cover opacity-60 blur-sm saturate-150" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/70 to-background" />
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 md:pt-10">
        {/* HERO */}
        {loading ? (
          <div className="grid items-start gap-8 md:grid-cols-[16rem_1fr]">
            <Skeleton className="mx-auto aspect-[3/4] w-44 rounded-2xl md:w-64" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-2/3 rounded-xl" />
              <Skeleton className="h-4 w-1/2 rounded-xl" />
              <Skeleton className="h-12 w-48 rounded-full" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          </div>
        ) : book ? (
          <section className="grid items-start gap-6 md:grid-cols-[16rem_1fr] md:gap-10">
            <div className="mx-auto aspect-[3/4] w-44 overflow-hidden rounded-2xl bg-content2 shadow-2xl md:w-64">
              <img src={book.bookImage} alt={book.title} decoding="async" className="h-full w-full object-cover" />
            </div>

            <div className="text-center md:text-left">
              <p className={`text-xs font-bold uppercase tracking-widest ${book.status === "ongoing" ? "text-warning" : "text-success"}`}>
                {book.status}
              </p>
              <h1 className="mt-1 font-erica font-normal capitalize text-4xl leading-tight tracking-tight md:text-5xl">{book.title}</h1>

              <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-default-500 md:justify-start">
                <span>{new Date(book.createdAt).getFullYear()}</span>
                <span>{chapters.length} chapters</span>
                <span className="font-semibold text-gold">{freeCount} free</span>
                <span className="flex items-center gap-1"><FaRegEye /> {book.views || 0}</span>
                <span className="flex items-center gap-1"><FaHeart className="text-gold" /> {book.likeCount || 0}</span>
                {book.country && (
                  <img
                    src={`https://hatscripts.github.io/circle-flags/flags/${getCountryFlagCode(book.country)}.svg`}
                    alt={`${book.country} flag`}
                    className="h-5 w-5 rounded-full"
                    onError={(e) => (e.currentTarget.src = "https://hatscripts.github.io/circle-flags/flags/un.svg")}
                  />
                )}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
                {book.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => navigate(`/novels?tags=${encodeURIComponent(tag)}`)}
                    className="rounded-full bg-content2 px-3 py-1 text-xs capitalize font-semibold text-default-600 transition-colors cursor-pointer hover:bg-content3"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row md:justify-start">
                <Button
                  ref={playButtonRef}
                  as={Link}
                  to={getReadLink()}
                  radius="full"
                  size="lg"
                  startContent={readIcon}
                  className="w-full bg-gold px-10 font-bold text-black sm:w-auto"
                >
                  {readLabel}
                </Button>
                {book.buyMeACoffeeLink && (
                  <Button
                    as="a"
                    href={book.buyMeACoffeeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    radius="full"
                    size="lg"
                    variant="bordered"
                    startContent={<GrDownload />}
                    className="w-full font-bold sm:w-auto"
                  >
                    Buy complete ebook
                  </Button>
                )}
              </div>

              <div className="mt-5 flex justify-center gap-2 md:justify-start">
                <ActionButton
                  icon={isBookmarked ? <FaBookmark /> : <FaRegBookmark />}
                  label={isBookmarked ? "Saved" : "Save"}
                  active={isBookmarked}
                  onClick={handleToggleBookmark}
                  disabled={!auth}
                />
                <ActionButton
                  icon={isLiked ? <FaHeart /> : <FaRegHeart />}
                  label={isLiked ? "Liked" : "Like"}
                  active={isLiked}
                  activeClass="text-danger"
                  onClick={handleToggleLike}
                  disabled={!auth}
                />
                {!isAdminUser && (
                  <ActionButton
                    icon={isSubscribedToAlerts ? <MdNotificationsActive /> : <MdNotificationsNone />}
                    label={isSubscribedToAlerts ? "Alerts on" : "Alerts"}
                    active={isSubscribedToAlerts}
                    activeClass="text-cyan-500"
                    onClick={handleToggleNotifications}
                    disabled={!auth || isTogglingAlert}
                    iconClass={justActivatedBell ? "animate__animated animate__swing" : ""}
                  />
                )}
                <ActionButton icon={<IoIosShareAlt />} label="Share" onClick={handleShare} />
              </div>

              <div className="mt-5 max-w-2xl md:max-w-none">
                <p className={`whitespace-pre-wrap text-left text-default-600 ${showFullDescription ? "" : "line-clamp-3"}`}>
                  {book.description}
                </p>
                {book.description?.length > 200 && (
                  <button type="button" onClick={() => setShowFullDescription((v) => !v)} className="mt-1 text-sm font-semibold text-gold hover:underline">
                    {showFullDescription ? "Show less" : "Show more"}
                  </button>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {/* TABS */}
        {book && (
          <section className="mt-10">
            <div role="tablist" className="flex gap-6 border-b border-divider">
              {TABS.map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={activeTab === id}
                  onClick={() => setActiveTab(id)}
                  className={`-mb-px border-b-2 pb-3 cursor-pointer text-sm font-bold uppercase tracking-wide transition-colors ${
                    activeTab === id ? "border-gold text-foreground" : "border-transparent text-default-500 hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {activeTab === "chapters" && (
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm text-default-500">{chapters.length} chapters</p>
                  <button
                    type="button"
                    onClick={() => setIsSortDesc((v) => !v)}
                    className="flex items-center gap-1 rounded-full bg-content2 px-3 py-1 text-xs font-semibold text-default-600 hover:bg-content3"
                  >
                    {isSortDesc ? <PiSortDescendingBold /> : <PiSortAscendingBold />}
                    {isSortDesc ? "Newest first" : "Oldest first"}
                  </button>
                </div>

                <ul className="divide-y divide-divider">
                  {sortedChapters.slice(0, visibleCount).map((chapter) => {
                    const isPurchased = auth?.user?.unlockedChapters?.includes(chapter._id);
                    const showAsLocked = chapter.isLocked && !isPurchased && !isAdminUser;
                    const showAsPurchased = chapter.isLocked && isPurchased && !isAdminUser;
                    const isResume = lastReadChapter?.number === chapter.chapterNo;

                    return (
                      <li key={chapter._id}>
                        <Link
                          to={`/book/${book.slug}/chapter/${chapter.chapterNo}`}
                          className="group flex items-center gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-content2"
                        >
                          <span className="w-10 shrink-0 text-center text-xl font-bold text-default-400">{chapter.chapterNo}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate capitalize font-semibold group-hover:text-gold">{chapter.title}</p>
                            <p className="mt-0.5 text-xs text-default-500">
                              {formatDate(chapter.createdAt)}
                              {isResume && <span className="ml-2 font-bold text-gold">{hasFinished ? "Last read" : "Resume here"}</span>}
                            </p>
                          </div>
                          <span className="flex shrink-0 items-center gap-1.5 text-sm font-bold">
                            {showAsLocked ? (
                              chapter.coinCost ? (
                                <span className="flex items-center gap-1 text-gold"><GiTwoCoins /> {chapter.coinCost}</span>
                              ) : (
                                <FaLock className="text-danger" />
                              )
                            ) : showAsPurchased ? (
                              <FaLockOpen className="text-success" />
                            ) : (
                              <FaPlay className="text-xs text-default-400 group-hover:text-gold" />
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                {visibleCount < sortedChapters.length && (
                  <div className="mt-4 text-center">
                    <Button radius="full" variant="bordered" className="font-bold" onPress={() => setVisibleCount((c) => c + CHAPTERS_PER_PAGE)}>
                      Show more chapters ({sortedChapters.length - visibleCount} left)
                    </Button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "comments" && (
              <div className="mt-6">
                <BookComments bookId={book._id} isAuthenticated={isAuthenticated} />
              </div>
            )}

            {activeTab === "details" && (
              <dl className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-3">
                {[
                  ["Author", book.author],
                  ["Category", book.category],
                  ["Released", formatDate(book.createdAt)],
                  ["Chapters", chapters.length],
                  ["Free chapters", freeCount],
                  ["Uploaded by", book.uploadedBy?.username],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs uppercase tracking-wide text-default-500">{label}</dt>
                    <dd className="mt-1 font-semibold capitalize">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        )}
      </div>

				<div className="mx-auto max-w-6xl px-4 pb-10">
						<BookRecommendations />
				</div>


      {/* Mobile floating read button, sits above the bottom nav */}
      {showFloatingButton && book && !loading && (
        <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 px-4 md:hidden animate__animated animate__fadeInUp">
          <Button as={Link} to={getReadLink()} radius="full" size="lg" startContent={readIcon} className="w-full bg-gold font-bold text-black shadow-xl">
            {readLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export default BookDetails;