import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import Hero from "../components/Hero";
import BookShelf from "../components/BookShelf";
import RecentlyAdded from "../components/RecentlyAdded";
import DiverseReaders from "../components/DiverseReaders";
import ContinueReadingHome from "../components/ContinueReadingHome";
import HomeLeaderboardWidget from "../components/HomeLeaderboardWidget";
import { useAuth } from "../context/useAuth";

const CACHE_KEY = "home_page_data";
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Each shelf has its own endpoint, so one failing never blanks the page
const ENDPOINTS = {
  newBooks: "/books/new",
  trendingBooks: "/books/trending",
  recentlyAdded: "/books/latest-updates",
  blNovels: "/books/search?category=BL",
  glNovels: "/books/search?category=GL",
  bgNovels: "/books/search?category=BG",
  noCPNovels: "/books/search?category=No%20CP",
};

const EMPTY = Object.fromEntries(Object.keys(ENDPOINTS).map((key) => [key, []]));

// Resets only when the user refreshes the page
let hasCheckedForReload = false;

function Home() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      // A browser refresh clears the cache
      if (!hasCheckedForReload) {
        const navEntry = performance.getEntriesByType("navigation")[0];
        if (navEntry?.type === "reload") sessionStorage.removeItem(CACHE_KEY);
        hasCheckedForReload = true;
      }

      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const { timestamp, data: cachedData } = JSON.parse(cached);
        if (Date.now() - timestamp <= CACHE_DURATION) {
          setData({ ...EMPTY, ...cachedData });
          setLoading(false);
          return;
        }
      }

      const keys = Object.keys(ENDPOINTS);
      const results = await Promise.allSettled(Object.values(ENDPOINTS).map((url) => api.get(url)));

      let anyFailed = false;
      const fetched = {};
      results.forEach((res, i) => {
        const ok = res.status === "fulfilled" && res.value.data.status === "success";
        if (!ok) anyFailed = true;
        fetched[keys[i]] = ok ? res.value.data.data : [];
      });

      setData(fetched);
      setLoading(false);
      // Don't cache a partial result, so the next visit retries
      if (!anyFailed) sessionStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: fetched }));
    };

    fetchHomeData();
  }, []);

  return (
    <div className="pb-6">
      {isAuthenticated ? <ContinueReadingHome /> : <Hero books={data.newBooks} loading={loading} />}

      <BookShelf title="Trending This Week" emoji="🔥" books={data.trendingBooks} loading={loading} ranked />
      <BookShelf title="New Stories" emoji="✨" books={data.newBooks} loading={loading} />
      <RecentlyAdded books={data.recentlyAdded} loading={loading} />
      <HomeLeaderboardWidget />
      <BookShelf title="BL Novels" emoji="💖" books={data.blNovels} loading={loading} viewMore={{ category: "BL" }} />
      <BookShelf title="GL Novels" emoji="🌸" books={data.glNovels} loading={loading} viewMore={{ category: "GL" }} />
      <BookShelf title="BG Novels" emoji="👩🏻‍❤️‍👨🏼" books={data.bgNovels} loading={loading} viewMore={{ category: "BG" }} />
      <BookShelf title="No CP Novels" emoji="🧭" books={data.noCPNovels} loading={loading} viewMore={{ category: "No CP" }} />

      <DiverseReaders />
    </div>
  );
}

export default Home;