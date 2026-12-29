import { useState, useEffect, useRef } from "react";
import api from "../api/axiosInstance";
import { startCase } from "lodash";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FaGift, FaLock, FaLockOpen } from "react-icons/fa";
import { RiArrowLeftSLine, RiArrowRightSLine, RiSettings3Line, RiCloseLine, RiListUnordered } from "react-icons/ri";
import { GiTwoCoins } from "react-icons/gi";
import { GrDownload } from "react-icons/gr";
import { PiShareFatBold, PiSparkleFill } from "react-icons/pi";
import { Button } from "@heroui/button";
import { Skeleton } from "@heroui/skeleton";
import { Switch } from "@heroui/switch";
import { Select, SelectItem } from "@heroui/select";
import { Slider } from "@heroui/slider";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import DOMPurify from "dompurify";
import { useAuth } from "../context/useAuth";
import AlertMessage from "../components/AlertMessage";
import BookRecommendations from "../components/BookRecommendations";
import { useChapterReadingTracker } from "../hooks/useChapterReadingTracker";
import "animate.css";

const DEFAULT_SETTINGS = {
  fontSize: 20,
  fontFamily: "serif",
  lineSpacing: 1.6,
  backgroundGradient: true,
  textAlignment: "left",
  letterSpacing: 0,
  wordSpacing: 0,
};

const isHtmlContent = (text) => Boolean(text) && /<p>|<br>|<div>|<ul>|<ol>|<strong>|<em>/i.test(text);

const readingTime = (content) => {
  if (!content) return "0 min";
  const minutes = Math.ceil(content.trim().split(/\s+/).length / 200);
  return minutes <= 1 ? "1 min" : `${minutes} mins`;
};

function BookReader() {
  const { auth, refreshUser } = useAuth();
  const { slug, chapterNo } = useParams();
  const navigate = useNavigate();

  const [bookId, setBookId] = useState(null);
  const [chapterId, setChapterId] = useState(null);
  const [chapterData, setChapterData] = useState(null);
  const [bookChapters, setBookChapters] = useState([]);
  const [bookImage, setBookImage] = useState(null);
  const [bookLink, setBookLink] = useState(null);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(-1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [unlockError, setUnlockError] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  const [readingSettings, setReadingSettings] = useState(() => {
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem("novelAngel_readingSettings")) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    localStorage.setItem("novelAngel_readingSettings", JSON.stringify(readingSettings));
  }, [readingSettings]);

  const unlockModal = useDisclosure();
  const listModal = useDisclosure();
  const chapterContentRef = useRef(null);

  const isReaderEligible =
    Boolean(auth?.user) && auth?.user?.role !== "admin" && !loading && Boolean(chapterData?.chapter) && !chapterData?.chapter?.isLocked;

  const { rewardBanner, dismissRewardBanner } = useChapterReadingTracker({
    chapterId,
    isEnabled: isReaderEligible,
    contentRef: chapterContentRef,
    onRewardEarned: () => refreshUser(),
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const bookResponse = await api.get(`/books/${slug}`);
        const book = bookResponse.data.data;
        setBookChapters(book.chapters);
        setBookImage(book.bookImage);
        setBookLink(book.buyMeACoffeeLink);
        setBookId(book._id);

        const index = book.chapters.findIndex((ch) => ch.chapterNo === Number(chapterNo));
        if (index === -1) {
          setError("Chapter not found.");
          setLoading(false);
          return;
        }
        const targetChapter = book.chapters[index];
        setChapterId(targetChapter._id);
        setCurrentChapterIndex(index);

        const chapterResponse = await api.get(`/books/${book._id}/chapters/${targetChapter.chapterNo}`);
        const responseData = chapterResponse.data.data;
        setChapterData({
          chapter: { ...targetChapter, ...(responseData.chapter || responseData) },
          bookTitle: book.title,
        });
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load chapter.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug, chapterNo]);

  useEffect(() => {
    if (loading) document.title = "Loading Reader… | Novel Angel";
    else if (chapterData?.chapter?.title && chapterData?.bookTitle)
      document.title = `Chapter ${chapterData.chapter.chapterNo}: ${startCase(chapterData.chapter.title)} – ${startCase(chapterData.bookTitle)} | Novel Angel`;
    else document.title = "Novel Reader | Novel Angel";
  }, [loading, chapterData]);

  // Thin reading-progress line
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [chapterData]);

  const goToChapter = (index) => {
    if (index >= 0 && index < bookChapters.length) navigate(`/book/${slug}/chapter/${bookChapters[index].chapterNo}`);
  };

  // Arrow keys turn chapters (only when nothing else has focus)
  useEffect(() => {
    const onKey = (e) => {
      if (e.target !== document.body) return;
      if (e.key === "ArrowRight") goToChapter(currentChapterIndex + 1);
      if (e.key === "ArrowLeft") goToChapter(currentChapterIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Jump the open chapter list to the current chapter
  useEffect(() => {
    if (listModal.isOpen) setTimeout(() => document.getElementById("current-chapter")?.scrollIntoView({ block: "center" }), 120);
  }, [listModal.isOpen]);

  const handleUnlockChapter = async () => {
    if (!auth) return setUnlockError("Please log in to unlock chapters.");
    setUnlockLoading(true);
    setUnlockError(null);
    try {
      await api.post(`/books/${bookId}/chapters/${chapterId}/unlock`);
      await refreshUser();
      const res = await api.get(`/books/${bookId}/chapters/${chapterData.chapter.chapterNo}`);
      const unlocked = res.data.data;
      setChapterData((prev) => ({ ...prev, chapter: { ...prev.chapter, ...(unlocked.chapter || unlocked), isLocked: false } }));
      return true;
    } catch (err) {
      // console.error("Unlock error:", err.response?.status, err.response?.data || err.message);
            const errorMessage =
              err.response?.data?.message ||
              err.response?.data?.error ||
              "Failed to unlock chapter.";
            setUnlockError(errorMessage);
      return false;
    } finally {
      setUnlockLoading(false);
    }
  };

  const updateSetting = (key, value) => setReadingSettings((prev) => ({ ...prev, [key]: value }));

  const contentStyles = {
    fontSize: `${readingSettings.fontSize}px`,
    fontFamily: readingSettings.fontFamily,
    lineHeight: readingSettings.lineSpacing,
    textAlign: readingSettings.textAlignment,
    letterSpacing: `${readingSettings.letterSpacing}px`,
    wordSpacing: `${readingSettings.wordSpacing}px`,
  };

  const handleShare = async () => {
    if (!chapterData?.bookTitle) return;
    const shareData = {
      title: chapterData.bookTitle,
      text: `I'm reading "${chapterData.chapter.title}" on NovelAngel!`,
      url: window.location.href,
    };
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

  const chapter = chapterData?.chapter;
  const isLocked = chapter?.isLocked;
  const hasPrev = currentChapterIndex > 0;
  const hasNext = currentChapterIndex < bookChapters.length - 1;

  // Called as a function (not used as a component) so sliders keep focus while dragging
  const renderSlider = ({ label, k, min, max, step, format }) => (
    <Slider
      label={label}
      size="sm"
      step={step}
      minValue={min}
      maxValue={max}
      value={readingSettings[k]}
      onChange={(v) => updateSetting(k, Array.isArray(v) ? v[0] : v)}
      color="warning"
      getValue={(v) => format(Array.isArray(v) ? v[0] : v)}
    />
  );

  return (
    <div className={`min-h-screen ${readingSettings.backgroundGradient ? "bg-custom-striped-light dark:bg-custom-striped" : ""}`}>
      {(error || unlockError) && (
        <AlertMessage message={error || unlockError} onClose={() => { setError(null); setUnlockError(null); }} />
      )}

      {/* Reading progress */}
      <div className="fixed left-0 top-0 z-50 h-0.5 bg-gold transition-[width] duration-150" style={{ width: `${progress}%` }} />

      {/* Reward toast */}
      {rewardBanner && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl bg-foreground p-4 text-background shadow-2xl animate__animated animate__fadeInUp">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <FaGift className="shrink-0 text-2xl text-gold" />
              <div>
                <p className="text-sm font-bold">+{rewardBanner.totalEarned} bonus coins earned!</p>
                <p className="mt-0.5 text-xs opacity-80">{rewardBanner.details}</p>
              </div>
            </div>
            <button onClick={dismissRewardBanner} aria-label="Close reward notification" className="font-bold opacity-70 cursor-pointer hover:opacity-100">✕</button>
          </div>
        </div>
      )}

      {/* Top bar */}
      <header className="sticky top-0 z-30 px-3 pt-3">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 rounded-full border border-divider bg-content1/90 px-3 shadow-lg backdrop-blur-lg md:px-5">
          {loading || !chapterData ? (
            <Skeleton className="h-8 w-48 rounded-lg" />
          ) : (
            <Link to={`/book/${slug || bookId}`} className="group flex min-w-0 items-center gap-2">
              <RiArrowLeftSLine className="shrink-0 text-2xl text-gold" />
              <img src={bookImage} alt="" decoding="async" className="h-9 w-7 shrink-0 rounded object-cover shadow" />
              <span className="truncate text-sm font-bold group-hover:text-gold md:text-base">{startCase(chapterData.bookTitle)}</span>
            </Link>
          )}
          {chapterData && (
            <div className="flex shrink-0 items-center">
              <Button isIconOnly variant="light" radius="full" size="sm" aria-label="Chapter list" onPress={listModal.onOpen}>
                <RiListUnordered className="text-xl" />
              </Button>
              {!isLocked && (
                <>
                  <Button isIconOnly variant="light" radius="full" size="sm" aria-label="Reading settings" onPress={() => setIsSettingsOpen(true)}>
                    <RiSettings3Line className="text-xl" />
                  </Button>
                  <Button isIconOnly variant="light" radius="full" size="sm" aria-label="Share chapter" onPress={handleShare}>
                    <PiShareFatBold className="text-lg" />
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Settings panel */}
      {isSettingsOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setIsSettingsOpen(false)} />
          <aside className="fixed right-0 top-0 z-50 h-full w-4/5 overflow-y-auto bg-content1 p-6 shadow-2xl md:w-96">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold">Reading settings</h3>
              <Button isIconOnly variant="light" radius="full" aria-label="Close settings" onPress={() => setIsSettingsOpen(false)}>
                <RiCloseLine className="text-2xl" />
              </Button>
            </div>
            <div className="space-y-7">
              {renderSlider({ label: "Text size", k: "fontSize", min: 12, max: 32, step: 1, format: (v) => `${v}px` })}
              <Select label="Font" selectedKeys={[readingSettings.fontFamily]} onChange={(e) => e.target.value && updateSetting("fontFamily", e.target.value)}>
                <SelectItem key="serif">Serif</SelectItem>
                <SelectItem key="sans-serif">Sans serif</SelectItem>
                <SelectItem key="monospace">Monospace</SelectItem>
              </Select>
              {renderSlider({ label: "Line spacing", k: "lineSpacing", min: 1, max: 3, step: 0.1, format: (v) => v.toFixed(1) })}
              <div>
                <p className="mb-2 text-sm font-medium">Alignment</p>
                <div className="flex gap-2">
                  {["left", "center", "justify"].map((align) => (
                    <Button
                      key={align}
                      size="sm"
                      radius="full"
                      className={`flex-1 font-semibold ${readingSettings.textAlignment === align ? "bg-gold text-black" : ""}`}
                      variant={readingSettings.textAlignment === align ? "solid" : "bordered"}
                      onPress={() => updateSetting("textAlignment", align)}
                    >
                      {startCase(align)}
                    </Button>
                  ))}
                </div>
              </div>
              {renderSlider({ label: "Letter spacing", k: "letterSpacing", min: -2, max: 5, step: 0.5, format: (v) => `${v}px` })}
              {renderSlider({ label: "Word spacing", k: "wordSpacing", min: -2, max: 10, step: 0.5, format: (v) => `${v}px` })}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Striped background</p>
                  <p className="text-xs text-default-500">Subtle pattern behind the text</p>
                </div>
                <Switch isSelected={readingSettings.backgroundGradient} onValueChange={(v) => updateSetting("backgroundGradient", v)} color="warning" aria-label="Striped background" />
              </div>
              <Button fullWidth radius="full" color="danger" variant="flat" onPress={() => setReadingSettings(DEFAULT_SETTINGS)}>
                Reset to default
              </Button>
            </div>
          </aside>
        </>
      )}

      {/* Chapter */}
      <main className="mx-auto max-w-2xl px-4 pb-10 pt-8 md:pt-12">
        {loading ? (
          <div className="flex items-center justify-center gap-2.5 py-24 text-lg font-medium text-gray-400">
            <span>loading...</span>
            <span
              className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-500 dark:border-gray-600 dark:border-t-gray-300"
              aria-hidden="true"
            />
          </div>
        ) : chapter ? (
          <>
            <header className="mb-8 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-gold">Chapter {chapter.chapterNo}</p>
              <h1 className="mt-2 font-erica capitalize font-normal text-3xl tracking-wide md:text-4xl">{startCase(chapter.title)}</h1>
              <p className="mt-3 text-sm text-default-500">
                {new Date(chapter.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                {!isLocked && ` · ${readingTime(chapter.content)} read`}
              </p>
            </header>

            {isLocked ? (
              <div className="flex flex-col items-center gap-4 rounded-3xl border border-divider bg-content1 px-6 py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger/10">
                  <FaLock className="text-2xl text-danger" />
                </div>
                <h2 className="text-2xl font-bold">This chapter is locked</h2>
                <p className="text-default-500">Unlock it with coins to keep reading.</p>
                <Button radius="full" size="lg" className="bg-gold px-8 font-bold text-black" onPress={() => { setUnlockError(null); unlockModal.onOpen(); }} isDisabled={!auth || unlockLoading}>
                  Unlock for <GiTwoCoins className="text-xl" /> {chapter.coinCost}
                </Button>
                {!auth && (
                  <>
                    <p className="text-sm text-default-500">Log in to unlock chapters</p>
                    <div className="flex gap-3">
                      <Button as={Link} to="/login" onPress={() => sessionStorage.setItem("lastVisited", window.location.pathname)} radius="full" variant="bordered" className="font-bold">
                        Log in
                      </Button>
                      <Button as={Link} to="/signup" onPress={() => sessionStorage.setItem("lastVisited", window.location.pathname)} radius="full" className="bg-foreground font-bold text-background">
                        Register
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div ref={chapterContentRef}>
                {isHtmlContent(chapter.content) ? (
                  <div
                    draggable="false"
                    className="chapter-content select-none text-foreground"
                    style={contentStyles}
                    onContextMenu={(e) => e.preventDefault()}
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(chapter.content) }}
                  />
                ) : (
                  <div draggable="false" className="select-none whitespace-pre-wrap" style={contentStyles} onContextMenu={(e) => e.preventDefault()}>
                    {chapter.content}
                  </div>
                )}
              </div>
            )}

            {bookLink && (
              <Button
                as="a"
                href={bookLink}
                target="_blank"
                rel="noopener noreferrer"
                radius="full"
                variant="bordered"
                size="lg"
                startContent={<GrDownload />}
                className="mt-12 h-auto w-full whitespace-normal py-3 font-bold"
              >
                Tired of waiting? Get the complete ebook
              </Button>
            )}

            <nav className="mt-10 flex items-center justify-between gap-3 border-t border-divider pt-6">
              <Button radius="full" variant="bordered" className="font-bold" isDisabled={!hasPrev} startContent={<RiArrowLeftSLine className="text-xl" />} onPress={() => goToChapter(currentChapterIndex - 1)}>
                Previous
              </Button>
              <Button radius="full" className="bg-gold px-6 font-bold text-black" isDisabled={!hasNext} endContent={<RiArrowRightSLine className="text-xl" />} onPress={() => goToChapter(currentChapterIndex + 1)}>
                Next chapter
              </Button>
            </nav>
          </>
        ) : null}
      </main>

      <div className="mx-auto max-w-4xl px-4 pb-10">
        <BookRecommendations />
      </div>

      {/* Chapter list */}
      <Modal isOpen={listModal.isOpen} onOpenChange={listModal.onOpenChange} scrollBehavior="inside" placement="auto">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Chapters</ModalHeader>
              <ModalBody className="px-2 pb-4">
                <ul>
                  {bookChapters.map((ch) => {
                    const paid = ch.isLocked && auth?.user?.unlockedChapters?.includes(ch._id);
                    const isCurrent = ch._id === chapterId;
                    return (
                      <li key={ch._id} id={isCurrent ? "current-chapter" : undefined}>
                        <button
                          onClick={() => {
                            onClose();
                            navigate(`/book/${slug}/chapter/${ch.chapterNo}`);
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-content2 ${isCurrent ? "bg-gold/15" : ""}`}
                        >
                          <span className="w-8 shrink-0 text-center font-bold text-default-400">{ch.chapterNo}</span>
                          <span className={`min-w-0 flex-1 truncate text-sm ${isCurrent ? "font-bold text-gold" : "font-medium"}`}>{startCase(ch.title)}</span>
                          <span className="shrink-0 text-xs font-bold">
                            {!ch.isLocked ? (
                              <span className="text-cyan-500">Free</span>
                            ) : paid ? (
                              <FaLockOpen className="text-success" />
                            ) : (
                              <span className="flex items-center gap-1 text-gold"><FaLock className="text-danger" /> {ch.coinCost}</span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Unlock modal: bottom sheet on phones, centered dialog on larger screens */}
      <Modal
        isOpen={unlockModal.isOpen}
        onOpenChange={unlockModal.onOpenChange}
        placement="auto"
        isDismissable={!unlockLoading}
        isKeyboardDismissDisabled={unlockLoading}
        hideCloseButton={unlockLoading}
        classNames={{
          base: "m-0 rounded-b-none rounded-t-3xl pb-[env(safe-area-inset-bottom)] sm:m-4 sm:rounded-3xl",
          backdrop: "bg-black/60 backdrop-blur-sm",
        }}
      >
        <ModalContent>
          {(onClose) => {
            const cost = chapter?.coinCost || 0;
            const purchasedBal = auth?.user?.coinBalance ?? 0;
            const bonusBal = auth?.user?.bonusCoinBalance ?? 0;
            const isBonusEligible = cost <= 20;
            const bonusToUse = isBonusEligible ? Math.min(bonusBal, cost) : 0;
            const purchasedToUse = cost - bonusToUse;
            const canAfford = isBonusEligible ? bonusBal + purchasedBal >= cost : purchasedBal >= cost;

            return (
              <>
                <ModalHeader className="flex-col items-center gap-3 pt-6 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/30">
                    <FaLock className="text-xl" />
                  </span>
                  <div>
                    <p className="text-xl font-bold">Unlock chapter {chapter?.chapterNo}</p>
                    {chapter?.title && <p className="mt-0.5 line-clamp-1 text-sm font-normal text-default-500">{startCase(chapter.title)}</p>}
                  </div>
                </ModalHeader>

                <ModalBody className="gap-4 pt-0">
                  <div className="flex items-center justify-center gap-2 rounded-2xl bg-content2 py-4">
                    <GiTwoCoins className="text-3xl text-gold" />
                    <span className="font-erica text-4xl tabular-nums tracking-wide text-gold">{cost}</span>
                    <span className="text-sm text-default-500">coins</span>
                  </div>

                  {!isBonusEligible && (
                    <p className="rounded-xl bg-warning/10 p-3 text-xs text-warning-600 dark:text-warning">
                      Chapters above 20 coins need <b>purchased coins</b>. Bonus coins can’t be used.
                    </p>
                  )}

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-default-500"><PiSparkleFill className="text-cyan-500" /> Bonus coins</span>
                      <b className="tabular-nums text-cyan-500">{bonusBal.toLocaleString()}</b>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-default-500"><GiTwoCoins className="text-gold" /> Purchased coins</span>
                      <b className="tabular-nums text-gold">{purchasedBal.toLocaleString()}</b>
                    </div>
                  </div>

                  {canAfford ? (
                    <p className="rounded-xl border border-divider px-3 py-2.5 text-center text-xs text-default-500">
                      You’ll pay{" "}
                      {bonusToUse > 0 && <b className="text-cyan-500">{bonusToUse} bonus</b>}
                      {bonusToUse > 0 && purchasedToUse > 0 && " + "}
                      {purchasedToUse > 0 && <b className="text-gold">{purchasedToUse} purchased</b>}
                      {" "}coins.
                    </p>
                  ) : (
                    <p className="rounded-xl bg-danger/10 p-3 text-center text-sm font-medium text-danger">
                      {isBonusEligible ? "You don’t have enough coins for this chapter." : `You need ${cost - purchasedBal} more purchased coins.`}
                    </p>
                  )}

                  {unlockError && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-center text-sm text-danger">{unlockError}</p>}
                </ModalBody>

                <ModalFooter className="flex-col-reverse gap-2 pb-6 sm:flex-row sm:justify-end">
                  <Button radius="full" variant="light" className="w-full sm:w-auto" onPress={onClose} isDisabled={unlockLoading}>Cancel</Button>
                  {canAfford ? (
                    <Button
                      radius="full"
                      size="lg"
                      className="w-full bg-gold font-bold text-black sm:w-auto"
                      isLoading={unlockLoading}
                      onPress={async () => {
                        const unlocked = await handleUnlockChapter();
                        if (unlocked) onClose();
                      }}
                    >
                      {unlockLoading ? "Unlocking…" : "Confirm unlock"}
                    </Button>
                  ) : (
                    <Button as={Link} to="/buy-coins" radius="full" size="lg" className="w-full bg-gold font-bold text-black sm:w-auto" onPress={onClose}>
                      Buy coins
                    </Button>
                  )}
                </ModalFooter>
              </>
            );
          }}
        </ModalContent>
      </Modal>
    </div>
  );
}

export default BookReader;