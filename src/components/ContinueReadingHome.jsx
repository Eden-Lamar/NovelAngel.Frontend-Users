import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { startCase } from "lodash";
import { Progress } from "@heroui/progress";
import { Skeleton } from "@heroui/skeleton";
import { FaPlay, FaRedoAlt } from "react-icons/fa";
import { FaCirclePlay } from "react-icons/fa6";
import api from "../api/axiosInstance";
import { useAuth } from "../context/useAuth";
import ViewMoreButton from "./ViewMoreButton";
import HorizontalScrollContainer from "./HorizontalScrollContainer";
import { SectionHeader, sectionClass } from "./BookShelf";

function ContinueReadingHome() {
  const { auth } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth?.token) return;
    api
      .get("/user/continue-reading")
      .then((res) => setItems(res.data.data || []))
      .catch((err) => console.error("Error fetching continue reading:", err))
      .finally(() => setLoading(false));
  }, [auth?.token]);

  if (!loading && items.length === 0) return null;

  return (
    <section className={sectionClass}>
      <SectionHeader title="Continue Reading" icon={FaCirclePlay} iconClass="text-red-500 text-3xl" action={!loading && <ViewMoreButton to="/library" text="View More" />} />

      {loading ? (
        <div className="flex gap-4 overflow-hidden pb-8 pt-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-[300px] shrink-0 rounded-2xl md:w-[340px]" />
          ))}
        </div>
      ) : (
        <HorizontalScrollContainer gap="gap-4">
          {items.slice(0, 8).map((item) => {
            const progress = item.totalChapters ? Math.min(100, Math.round((item.lastChapter.number / item.totalChapters) * 100)) : 0;
            // Finished books restart from chapter 1
            const finished = progress >= 100;
            return (
              <Link
                key={item.bookId}
                to={`/book/${item.slug || item.bookId}/chapter/${finished ? 1 : item.lastChapter.number}`}
                draggable={false}
                className="group flex w-[300px] gap-4 rounded-2xl border border-divider bg-content1 p-3 transition-colors hover:border-gold/40 hover:bg-content2 md:w-[340px]"
              >
                <img
                  src={item.bookImage}
                  alt=""
                  decoding="async"
                  loading="lazy"
                  draggable={false}
                  className="h-28 w-20 shrink-0 rounded-xl object-cover shadow-md"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <h3 className="line-clamp-2 text-sm font-bold group-hover:text-gold md:text-base">{startCase(item.bookTitle)}</h3>
                  <p className="mt-1 truncate text-xs text-default-500">
                    <span className="font-bold text-gold">Ch {item.lastChapter.number}</span> · {startCase(item.lastChapter.title)}
                  </p>
                  <div className="mt-auto">
                    <Progress
                      value={progress}
                      size="sm"
                      aria-label="Reading progress"
                      classNames={{ indicator: "bg-gradient-to-r from-gold to-cyan-500" }}
                    />
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-default-500">{progress}% · {item.totalChapters} chapters</span>
                      <span className="flex items-center gap-1 font-bold text-gold">
                        {finished ? <FaRedoAlt className="text-[10px]" /> : <FaPlay className="text-[10px]" />}
                        {finished ? "Read again" : "Resume"}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </HorizontalScrollContainer>
      )}
    </section>
  );
}

export default ContinueReadingHome;