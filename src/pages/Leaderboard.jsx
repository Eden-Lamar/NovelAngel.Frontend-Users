import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '@heroui/avatar';
import { Button } from '@heroui/button';
import { Chip } from '@heroui/chip';
import { Skeleton } from '@heroui/skeleton';
import { FaCrown, FaTrophy, FaArrowLeft } from 'react-icons/fa';
import { GiTwoCoins } from 'react-icons/gi';
import api from '../api/axiosInstance';
import { useAuth } from '../context/useAuth';
import AlertMessage from '../components/AlertMessage';

export default function Leaderboard() {
  const { auth, isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const query = selectedMonth
        ? `/rewards/leaderboard?month=${selectedMonth}&limit=50`
        : '/rewards/leaderboard?limit=50';
      const res = await api.get(query);
      setData(res.data.data);
      if (!selectedMonth && res.data.data?.month) {
        setSelectedMonth(res.data.data.month);
      }
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leaderboard.');
    } finally {
      setLoading(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const rankings = data?.rankings || [];
  const first = rankings.find((r) => r.rank === 1);
  const second = rankings.find((r) => r.rank === 2);
  const third = rankings.find((r) => r.rank === 3);
  const restOfList = rankings.filter((r) => r.rank >= 4);

  // Order for visual podium: 2nd (left), 1st (center), 3rd (right)
  const podiumSlots = [
    {
      rank: 2,
      entry: second,
      ringClass: 'ring-4 ring-slate-300 shadow-lg shadow-slate-400/20',
      badgeBg: 'bg-slate-200 text-slate-900',
      nameClass: 'text-slate-100',
      pedestalHeight: 'h-28 sm:h-32',
      pedestalStyle:
        'bg-gradient-to-b from-slate-300/35 via-slate-400/15 to-transparent border-t-2 border-x border-slate-300/60',
      prizeDefault: 600,
    },
    {
      rank: 1,
      entry: first,
      ringClass: 'ring-4 ring-[#FFD700] shadow-xl shadow-amber-500/30',
      badgeBg: 'bg-[#FFD700] text-black',
      nameClass: 'text-[#FFD700]',
      pedestalHeight: 'h-36 sm:h-44',
      pedestalStyle:
        'bg-gradient-to-b from-amber-400/40 via-amber-500/15 to-transparent border-t-2 border-x border-[#FFD700]/80',
      prizeDefault: 1000,
    },
    {
      rank: 3,
      entry: third,
      ringClass: 'ring-4 ring-amber-600 shadow-lg shadow-amber-700/20',
      badgeBg: 'bg-amber-600 text-white',
      nameClass: 'text-amber-300',
      pedestalHeight: 'h-24 sm:h-28',
      pedestalStyle:
        'bg-gradient-to-b from-amber-600/35 via-amber-700/15 to-transparent border-t-2 border-x border-amber-500/60',
      prizeDefault: 400,
    },
  ];

  return (
    <div className="container mx-auto px-3 md:px-8 py-8 max-w-4xl space-y-8">
      {error && <AlertMessage message={error} onClose={() => setError(null)} />}

      {/* Top Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/rewards"
            className="inline-flex items-center gap-1.5 text-xs text-cyan-500 hover:underline font-medium"
          >
            <FaArrowLeft /> Back to Rewards Hub
          </Link>
          <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500 flex items-center gap-2.5">
            <FaTrophy className="text-gold text-2xl md:text-3xl" />
            Monthly Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Top 5 readers win up to 1,000 bonus coins at month-end.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-end">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Select leaderboard month"
            className="px-3 py-1.5 rounded-xl text-sm bg-gray-100 dark:bg-[#1a1b23] border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Point Rules Quick Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-gray-100/80 dark:bg-[#16171f] border border-gray-200 dark:border-gray-800 text-xs text-gray-600 dark:text-gray-400">
        <span className="font-semibold text-gray-800 dark:text-gray-200">Earn Points:</span>
        <span>Premium Chapter (+2)</span>
        <span>•</span>
        <span>7-Day Streak (+10)</span>
        <span>•</span>
        <span>Complete Novel (+25)</span>
        <span>•</span>
        <span>Referral Signup (+5) / 1st Purchase (+20)</span>
      </div>

      {/* Logged-In User Standing Card */}
      {isAuthenticated && data?.myStanding && (
        <div className="p-4 rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-cyan-500/10 via-transparent to-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-cyan-500 font-bold">
              Your {data.month} Standing
            </p>
            <p className="text-lg font-bold mt-0.5">
              {data.myStanding.rank
                ? `Rank #${data.myStanding.rank} • ${data.myStanding.points.toLocaleString()} pts`
                : 'Unranked (0 pts)'}
            </p>
          </div>
          {data.myStanding.pointsToNextRank > 0 && (
            <Chip color="warning" variant="flat" size="sm">
              {data.myStanding.pointsToNextRank.toLocaleString()} pts behind{' '}
              {data.myStanding.nextRankTarget ? `Rank #${data.myStanding.nextRankTarget}` : 'the board'}
            </Chip>
          )}
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4 items-end pt-8">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-60 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : rankings.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#14151c] space-y-3">
          <FaTrophy className="text-4xl text-gray-500 mx-auto" />
          <h2 className="text-lg font-bold">No Rankings Yet for {selectedMonth}</h2>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            Read any unlocked premium chapter for at least 30 seconds to claim the #1 spot on this month&apos;s podium!
          </p>
          <Button as={Link} to="/novels" color="warning" size="sm">
            Browse Novels
          </Button>
        </div>
      ) : (
        <>
          {/* TOP 3 PODIUM STAGE (2nd Left, 1st Center, 3rd Right) */}
          <div className="rounded-3xl pt-10 px-3 sm:px-8 overflow-hidden shadow-2xl">
            <div className="grid grid-cols-3 gap-2 sm:gap-6 items-end max-w-2xl mx-auto">
              {podiumSlots.map((slot) => {
                const { rank, entry } = slot;
                const isFirst = rank === 1;
                const prizeCoins =
                  entry?.prizeCoins ??
                  data?.prizePool?.find((p) => p.rank === rank)?.bonusCoins ??
                  slot.prizeDefault;

                return (
                  <div key={rank} className="flex flex-col items-center text-center">
                    {/* Crown for #1 */}
                    {isFirst ? (
                      <FaCrown className="text-2xl sm:text-3xl text-[#FFD700] mb-1.5 drop-shadow-[0_0_10px_rgba(255,215,0,0.6)]" />
                    ) : (
                      <div className="h-6 sm:h-7" />
                    )}

                    {/* Avatar + Corner Rank Circle */}
                    <div className="relative mb-3">
                      <Avatar
                        src={entry?.avatar}
                        name={entry ? entry.username : '?'}
                        className={`${
                          isFirst ? 'w-20 h-20 sm:w-24 sm:h-24 text-xl' : 'w-14 h-14 sm:w-20 sm:h-20 text-base'
                        } ${slot.ringClass} bg-gray-800 text-white font-bold`}
                      />
                      <span
                        className={`absolute -top-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs sm:text-sm font-extrabold shadow-md ${slot.badgeBg}`}
                      >
                        {rank}
                      </span>
                    </div>

                    {/* Username & Points */}
                    <p
                      className={`font-bold text-xs sm:text-base truncate w-full px-1 ${
                        entry ? slot.nameClass : 'text-gray-500'
                      }`}
                    >
                      {entry ? entry.username : 'Open Spot'}
                    </p>
                    <p
                      className={`text-xs sm:text-sm font-semibold mt-0.5 mb-3 ${
                        isFirst ? 'text-amber-400' : 'text-gray-400'
                      }`}
                    >
                      {entry ? `${entry.points.toLocaleString('en-US')} pts` : '0 pts'}
                    </p>

                    {/* Stepped Glass Pedestal with Prize Pill */}
                    <div
                      className={`w-full rounded-t-2xl ${slot.pedestalHeight} ${slot.pedestalStyle} flex flex-col items-center justify-center px-1.5`}
                    >
                      <span className="text-[10px] uppercase tracking-wider text-gray-400">
                        Prize
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-white mt-0.5">
                        <GiTwoCoins className="text-[#FFD700]" />
                        {prizeCoins.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RANKS #4 AND BELOW */}
          {restOfList.length > 0 && (
            <div className="rounded-2xl overflow-hidden shadow-md">
              {restOfList.map((row) => {
                const isMe = row.userId === auth?.user?._id;
                return (
                  <div
                    key={row.userId}
                    className={`flex items-center justify-between gap-3 px-4 sm:px-6 py-4 transition-colors ${
                      isMe
                        ? 'bg-cyan-500/10'
                        : 'hover:bg-gray-50 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                      <span className="w-8 text-sm font-bold text-gray-500 dark:text-gray-400 flex-shrink-0">
                        #{row.rank}
                      </span>

                      <Avatar
                        src={row.avatar}
                        name={row.username}
                        size="md"
                        className="flex-shrink-0 font-bold"
                      />

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm sm:text-base truncate">
                            {row.username}
                          </p>
                          {isMe && (
                            <Chip size="sm" color="primary" variant="flat">
                              You
                            </Chip>
                          )}
                          {row.prizeCoins > 0 && (
                            <Chip size="sm" color="warning" variant="flat">
                              +{row.prizeCoins} Coins
                            </Chip>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {row.uniquePremiumChaptersRead}{' '}
                          {row.uniquePremiumChaptersRead === 1
                            ? 'premium chapter read'
                            : 'premium chapters read'}
                        </p>
                      </div>
                    </div>

                    <span className="font-extrabold text-sm sm:text-base text-amber-500 flex-shrink-0">
                      {row.points.toLocaleString('en-US')}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}