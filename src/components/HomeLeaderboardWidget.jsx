import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@heroui/button";
import { Avatar } from "@heroui/avatar";
import { FaCrown } from "react-icons/fa";
import { GiTwoCoins } from "react-icons/gi";
import api from "../api/axiosInstance";
import { sectionClass } from "./BookShelf";

const formatMonth = (value) => {
  if (!value) return "";
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1).toLocaleString("en-US", { month: "long", year: "numeric" });
};

export default function HomeLeaderboardWidget() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api
      .get("/rewards/leaderboard?limit=5")
      .then((res) => isMounted && setData(res.data.data))
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  if (!data?.rankings?.length) return null;

  return (
    <section className={sectionClass}>
      <div className="rounded-3xl border border-divider bg-content1 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-erica font-normal text-2xl tracking-wide md:text-3xl">Top Readers 🏆</h2>
            <p className="mt-1 text-sm text-default-500">
              {formatMonth(data.month)} · the top 5 win up to 1,000 bonus coins
            </p>
          </div>
          <Button as={Link} to="/leaderboard" radius="full" className="bg-gold font-bold text-black">
            Full leaderboard
          </Button>
        </div>

        <ol className="mt-4 divide-y divide-divider">
          {data.rankings.map((entry) => (
            <li key={entry.userId} className="flex items-center gap-3 py-3">
              <span className="flex w-7 shrink-0 justify-center text-sm font-bold text-default-500">
                {entry.rank === 1 ? <FaCrown className="text-lg text-gold" /> : entry.rank}
              </span>
              <Avatar src={entry.avatar} name={entry.username} size="sm" className="shrink-0" />
              <p className="min-w-0 flex-1 truncate font-semibold">{entry.username}</p>
              {entry.prizeCoins > 0 && (
                <span className="hidden items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-xs font-bold text-gold sm:flex">
                  <GiTwoCoins /> {entry.prizeCoins.toLocaleString("en-US")}
                </span>
              )}
              <span className="shrink-0 text-sm font-extrabold">{entry.points.toLocaleString("en-US")} pts</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}