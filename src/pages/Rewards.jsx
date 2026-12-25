import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@heroui/button';
import { Chip } from '@heroui/chip';
import { Progress } from '@heroui/progress';
import { Skeleton } from '@heroui/skeleton';
import { GiTwoCoins } from 'react-icons/gi';
import { PiSparkleFill } from 'react-icons/pi';
import {
  FaCalendarCheck,
  FaTrophy,
  FaUserFriends,
  FaBookReader,
  FaHistory,
  FaCopy,
  FaCheck,
  FaExclamationTriangle,
  FaGift,
  FaArrowUp,
  FaArrowDown,
} from 'react-icons/fa';
import api from '../api/axiosInstance';
import { useAuth } from '../context/useAuth';
import AlertMessage from '../components/AlertMessage';

const TABS = [
  { id: 'milestones', label: 'Milestones', icon: <FaBookReader /> },
  { id: 'referrals', label: 'Invite', icon: <FaUserFriends /> },
  { id: 'ledger', label: 'History', icon: <FaHistory /> },
];

const panel = 'rounded-3xl border border-divider bg-content1 shadow-sm';

// Two reward types, always shown differently:
// bonus coins = cyan sparkle, leaderboard points = violet trophy
function Coins({ amount, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap font-semibold text-cyan-600 dark:text-cyan-400 ${className}`}>
      <PiSparkleFill aria-hidden="true" />
      {amount} coins
    </span>
  );
}

function Points({ amount, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap font-semibold text-violet-600 dark:text-violet-400 ${className}`}>
      <FaTrophy aria-hidden="true" />
      {amount} pts
    </span>
  );
}

function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-3 pt-2">
      <Button size="sm" radius="full" variant="bordered" isDisabled={page <= 1} onPress={() => onChange(page - 1)}>
        Previous
      </Button>
      <span className="text-xs tabular-nums text-default-500">
        {page} / {totalPages}
      </span>
      <Button size="sm" radius="full" variant="bordered" isDisabled={page >= totalPages} onPress={() => onChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}

function WalletCard({ label, amount, hint, icon, tone }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br p-4 md:p-5 ${tone.card}`}>
      {/* Watermark */}
      <span aria-hidden="true" className={`pointer-events-none absolute -bottom-4 -right-3 text-8xl opacity-10 ${tone.text}`}>
        {icon}
      </span>
      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-default-500">
        <span className={`text-sm ${tone.text}`}>{icon}</span>
        {label}
      </p>
      <p className={`mt-2 font-erica text-3xl tabular-nums tracking-wide md:text-4xl ${tone.text}`}>
        {amount.toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-default-500">{hint}</p>
    </div>
  );
}

export default function Rewards() {
  const { auth, isAuthenticated, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState('milestones');
  const [dashboard, setDashboard] = useState(null);
  const [referrals, setReferrals] = useState(null);
  const [ledgerPage, setLedgerPage] = useState(1);
  const [progressPage, setProgressPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const fetchRewardsData = useCallback(
    async (lPage = 1, pPage = 1) => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [dashRes, refRes] = await Promise.all([
          api.get(
            `/rewards/dashboard?page=${lPage}&limit=15&progressPage=${pPage}&progressLimit=6`
          ),
          api.get('/rewards/referrals'),
        ]);

        setDashboard(dashRes.data.data);
        setReferrals(refRes.data.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load rewards data.');
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    fetchRewardsData(ledgerPage, progressPage);
  }, [fetchRewardsData, ledgerPage, progressPage]);

  const handleDailyCheckIn = async () => {
    setCheckInLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await api.post('/rewards/check-in');
      setSuccessMsg(res.data.message || 'Daily check-in claimed!');
      await Promise.all([fetchRewardsData(ledgerPage, progressPage), refreshUser()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to claim daily check-in.');
    } finally {
      setCheckInLoading(false);
    }
  };

  const referralUrl = referrals?.referralLink || (referrals?.referralCode ? `${window.location.origin}/signup?ref=${referrals.referralCode}` : '');

  const handleCopyReferral = async () => {
    if (!referralUrl) return;
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setError('Could not copy referral link.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="relative mx-auto max-w-xl overflow-hidden px-4 py-20 text-center">
        <div className="relative space-y-5">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-gold/10">
            <FaTrophy className="text-3xl text-gold" />
          </div>
          <h1 className="font-erica font-normal text-3xl tracking-wide md:text-4xl">Novel Angel Rewards</h1>
          <p className="text-default-500">
            Log in or create an account to earn daily check-in coins, unlock reading milestones, invite friends, and climb the monthly leaderboard.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button as={Link} to="/signup" radius="full" size="lg" className="bg-gold font-bold text-black">
              Create account
            </Button>
            <Button as={Link} to="/login" radius="full" size="lg" variant="bordered" className="font-semibold">
              Log in
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const checkInSchedule = dashboard?.checkIn?.schedule || [2, 3, 10, 3, 5, 5, 20];
  const currentStreak = dashboard?.checkIn?.currentStreak || 0;
  const claimedToday = dashboard?.checkIn?.checkedInToday || false;

  // Determine which day (1..7) is active/next in the 7-day cycle
  const cycleDay = currentStreak > 0 ? ((currentStreak - 1) % 7) + 1 : 0;
  const nextClaimDay = claimedToday ? cycleDay : (currentStreak % 7) + 1;
  const daysDone = claimedToday ? cycleDay : currentStreak % 7;

  const firstLoad = loading && !dashboard;
  const purchased = dashboard?.balances?.purchasedCoins ?? auth?.user?.coinBalance ?? 0;
  const bonus = dashboard?.balances?.bonusCoins ?? auth?.user?.bonusCoinBalance ?? 0;
  const cap = referrals?.monthlyCap;
  const capUsed = cap?.used ?? 0;
  const capLimit = cap?.limit ?? 10;
  const onRegister = referrals?.rewardsConfig?.referrerOnRegister ?? 20;
  const onPurchase = referrals?.rewardsConfig?.referrerOnFirstPurchase ?? 50;

  return (
    <div className="relative mx-auto max-w-6xl space-y-6 px-3 py-8 md:px-8">
      {error && <AlertMessage message={error} onClose={() => setError(null)} />}

      {successMsg && (
        <div role="status" className="relative flex items-center justify-between rounded-2xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-500">
          <span>🎉 {successMsg}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setSuccessMsg(null)} className="ml-4 font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Header + wallets */}
      <header className="relative grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <h1 className="font-erica font-normal text-4xl md:text-5xl tracking-wide">Rewards</h1>
          <p className="mt-2 max-w-md text-sm text-default-500">
            Earn bonus coins through daily check-ins, reading milestones, referrals, and monthly rankings.
          </p>
        </div>

        {firstLoad ? (
          <Skeleton className="h-28 w-full rounded-3xl lg:w-[27rem]" />
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:w-[27rem]">
            <WalletCard
              label="Purchased"
              amount={purchased}
              hint="Coins you bought"
              icon={<GiTwoCoins />}
              tone={{ card: 'border-gold/25 from-gold/5 to-transparent', text: 'text-gold' }}
            />
            <WalletCard
              label="Bonus"
              amount={bonus}
              hint="Coins you earned"
              icon={<PiSparkleFill />}
              tone={{ card: 'border-cyan-500/25 from-cyan-500/5 to-transparent', text: 'text-cyan-500' }}
            />
          </div>
        )}
      </header>

      {/* Expiring bonus coins */}
      {dashboard?.expiryNotice?.expiringAmount > 0 && dashboard?.expiryNotice?.expiresAt && (
        <div className="relative flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-600 dark:text-amber-400 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <FaExclamationTriangle className="shrink-0 text-base" />
            <span>
              <strong>{dashboard.expiryNotice.expiringAmount.toLocaleString()} bonus coins</strong> will expire on{' '}
              <strong>
                {new Date(dashboard.expiryNotice.expiresAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  timeZone: 'UTC',
                })}
              </strong>
              . Bonus coins unlock chapters priced up to {dashboard?.balances?.bonusChapterMaxCost ?? 20} coins.
            </span>
          </div>
          <Button as={Link} to="/novels" size="sm" radius="full" color="warning" variant="flat" className="shrink-0 font-semibold">
            Use them now
          </Button>
        </div>
      )}

      {/* Daily check-in */}
      <section className={`${panel} relative overflow-hidden p-5 md:p-7`}>
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/10 ring-1 ring-cyan-500/30">
              <FaCalendarCheck className="text-xl text-cyan-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold md:text-xl">
                {currentStreak > 0 ? `${currentStreak}-day streak` : 'Start your streak'}
              </h2>
              <p className="text-xs text-default-500">
                Best: {dashboard?.checkIn?.highestStreak || 0} day(s) · Resets at 00:00 NY time
              </p>
            </div>
          </div>

          <Button
            radius="full"
            size="lg"
            variant={claimedToday ? 'flat' : 'solid'}
            color={claimedToday ? 'success' : 'default'}
            isDisabled={claimedToday || loading}
            isLoading={checkInLoading}
            onPress={handleDailyCheckIn}
            className={`w-full font-bold sm:w-auto ${claimedToday ? '' : 'bg-gold text-black'}`}
          >
            {claimedToday
              ? '✓ Claimed today'
              : `Claim Day ${nextClaimDay} · ${checkInSchedule[nextClaimDay - 1]} bonus coins`}
          </Button>
        </div>

        <div className="relative mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-default-500">
          <span className="flex items-center gap-1.5">
            <PiSparkleFill aria-hidden="true" className="text-cyan-500" />
            Bonus coins unlock chapters
          </span>
          <span className="flex items-center gap-1.5">
            <FaTrophy aria-hidden="true" className="text-violet-500" />
            Points (pts) raise your monthly leaderboard rank
          </span>
        </div>

        <Progress
          size="sm"
          aria-label="Weekly streak progress"
          value={(daysDone / 7) * 100}
          className="relative mt-5"
          classNames={{ indicator: 'bg-gradient-to-r from-cyan-500 to-gold' }}
        />

        <ol className="relative mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8 md:gap-3">
          {checkInSchedule.map((coins, idx) => {
            const dayNum = idx + 1;
            const isCompleted = dayNum <= daysDone;
            const isTodayTarget = !claimedToday && dayNum === nextClaimDay;
            const isFinal = dayNum === 7;

            let tile = 'border-divider bg-content2/60';
            if (isFinal) tile = 'border-gold/40 bg-gradient-to-br from-gold/20 to-transparent';
            if (isCompleted) tile = 'border-green-500/40 bg-green-500/10';
            if (isTodayTarget) tile = 'border-gold bg-gold/15 ring-2 ring-gold/30';

            return (
              <li
                key={dayNum}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-center ${tile} ${isFinal ? 'col-span-2' : ''}`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider text-default-500">Day {dayNum}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full ${isCompleted ? 'bg-green-500 text-black' : 'bg-cyan-500/15 text-cyan-500'}`}>
                  {isCompleted ? <FaCheck /> : isFinal ? <FaGift /> : <PiSparkleFill />}
                </span>
                <span className="text-xs font-bold tabular-nums md:text-sm">{coins} coins</span>
                {isFinal && <Points amount={10} className="text-[11px]" />}
              </li>
            );
          })}
        </ol>
      </section>

      {/* Tabs */}
      <nav className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 gap-1 rounded-full border border-divider bg-content2 p-1 sm:w-[26rem]">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center cursor-pointer justify-center gap-2 rounded-full py-2 text-sm font-semibold transition-colors ${
                activeTab === tab.id ? 'bg-foreground text-background shadow' : 'text-default-500 hover:text-foreground'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
        <Button as={Link} to="/leaderboard" radius="full" variant="bordered" className="border-gold/50 font-semibold text-gold" startContent={<FaTrophy />}>
          Leaderboard
        </Button>
      </nav>

      {/* Reading milestones */}
      {activeTab === 'milestones' && (
        <section className={`${panel} space-y-5 p-5 md:p-6`}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-lg font-bold">Reading milestones</h3>
              <p className="text-xs text-default-500">
                Read premium chapters to unlock milestone and completion bonuses on each novel.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-1.5">
              {(dashboard?.rules?.readingMilestones || []).map((m) => (
                <div
                  key={m.chaptersRequired}
                  className="flex flex-col items-center gap-0.5 rounded-2xl border border-divider px-1 py-2 text-xs sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-3 sm:py-1"
                >
                  <span className="whitespace-nowrap">{m.chaptersRequired} chapters</span>
                  <span aria-hidden="true" className="hidden text-default-400 sm:inline">→</span>
                  <Coins amount={m.rewardCoins} />
                </div>
              ))}
            </div>
          </div>

          {firstLoad ? (
            <Skeleton className="h-32 w-full rounded-2xl" />
          ) : (dashboard?.novelProgress || []).length === 0 ? (
            <div className="space-y-3 py-12 text-center">
              <FaBookReader className="mx-auto text-4xl text-default-300" />
              <p className="text-sm text-default-500">You haven&apos;t recorded any premium chapter reads yet.</p>
              <Button as={Link} to="/novels" radius="full" className="bg-gold font-bold text-black">
                Start reading
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {dashboard.novelProgress.map((item) => {
                  const count = item.uniquePremiumChaptersRead || 0;
                  const nextMilestone = item.nextMilestone;
                  const pct = nextMilestone
                    ? Math.min(100, Math.round((count / nextMilestone.chaptersRequired) * 100))
                    : 100;

                  return (
                    <Link
                      key={item.bookId}
                      to={`/book/${item.slug || item.bookId}`}
                      className="group flex items-center gap-4 rounded-2xl border border-divider bg-content2/40 p-3 transition-all hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-lg"
                    >
                      {item.bookImage && (
                        <img src={item.bookImage} alt="" loading="lazy" className="h-24 w-[72px] shrink-0 rounded-xl object-cover shadow-md" />
                      )}
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className="truncate text-sm font-bold group-hover:text-gold">{item.title}</span>
                          {item.completionRewardClaimed && (
                            <Chip size="sm" color="success" variant="flat">
                              Completed
                            </Chip>
                          )}
                        </div>
                        <Progress
                          size="sm"
                          value={pct}
                          aria-label={`Milestone progress for ${item.title}`}
                          classNames={{ indicator: 'bg-gradient-to-r from-gold to-amber-300' }}
                        />
                        <div className="flex justify-between gap-2 text-xs text-default-500">
                          <span>
                            {count}
                            {nextMilestone ? ` / ${nextMilestone.chaptersRequired}` : ''} chapters
                          </span>
                          {nextMilestone ? (
                            <span className="flex items-center gap-1">
                              Next: <Coins amount={nextMilestone.rewardCoins} />
                            </span>
                          ) : (
                            <span className="font-semibold text-success">All unlocked</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <Pager page={progressPage} totalPages={dashboard?.novelProgressPagination?.totalPages ?? 1} onChange={setProgressPage} />
            </>
          )}
        </section>
      )}

      {/* Referrals */}
      {activeTab === 'referrals' && (
        <div className="space-y-4">
          <section className="relative overflow-hidden rounded-3xl border border-gold/25 bg-content1 p-5 md:p-7">
            <FaGift aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 text-[9rem] text-gold opacity-10" />
            <div className="relative space-y-5">
              <h3 className="font-erica font-normal text-2xl tracking-wide">Invite friends, earn coins</h3>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { title: 'When a friend signs up and verifies their email', coins: onRegister, pts: 5 },
                  { title: 'When they make their first coin purchase', coins: onPurchase, pts: 20 },
                ].map((reward) => (
                  <div key={reward.title} className="space-y-3 rounded-2xl border border-divider bg-content1/70 p-4">
                    <p className="text-xs text-default-500">{reward.title}</p>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="rounded-full bg-cyan-500/10 px-3 py-1">
                        <Coins amount={reward.coins} />
                      </span>
                      <span className="rounded-full bg-violet-500/10 px-3 py-1">
                        <Points amount={reward.pts} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 rounded-3xl border border-divider bg-content2 p-1.5 sm:flex-row sm:rounded-full">
                <input
                  type="text"
                  readOnly
                  aria-label="Your invite link"
                  value={referralUrl}
                  onFocus={(e) => e.target.select()}
                  className="min-w-0 flex-1 bg-transparent px-4 py-2 font-mono text-sm outline-none"
                />
                <Button
                  radius="full"
                  color={copiedLink ? 'success' : 'default'}
                  className={`font-bold ${copiedLink ? '' : 'bg-gold text-black'}`}
                  startContent={copiedLink ? <FaCheck /> : <FaCopy />}
                  onPress={handleCopyReferral}
                >
                  {copiedLink ? 'Copied!' : 'Copy link'}
                </Button>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs text-default-500">
                  <span>Verified invites this month</span>
                  <span className="font-semibold tabular-nums">{capUsed} / {capLimit}</span>
                </div>
                <Progress
                  size="sm"
                  aria-label="Monthly referral cap"
                  value={capLimit ? (capUsed / capLimit) * 100 : 0}
                  classNames={{ indicator: 'bg-gold' }}
                />
              </div>
            </div>
          </section>

          <section className={`${panel} p-5 md:p-6`}>
            <h4 className="mb-2 text-base font-bold">Your invited friends</h4>
            {(referrals?.referrals || []).length === 0 ? (
              <p className="py-8 text-center text-sm text-default-500">
                No referrals yet. Share your link above to start earning!
              </p>
            ) : (
              <ul className="divide-y divide-divider">
                {referrals.referrals.map((ref) => (
                  <li key={ref.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 font-bold uppercase text-gold">
                        {(ref.username || 'R').charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{ref.username || 'Reader'}</p>
                        <p className="text-xs text-default-500">Joined {new Date(ref.joinedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Chip
                        size="sm"
                        variant="flat"
                        color={
                          ref.status === 'verified'
                            ? 'success'
                            : ref.status === 'pending_verification'
                            ? 'warning'
                            : 'default'
                        }
                      >
                        {ref.status === 'verified'
                          ? `Verified · ${onRegister} coins`
                          : ref.status === 'pending_verification'
                          ? 'Pending email'
                          : 'Cap reached'}
                      </Chip>
                      {ref.firstPurchaseRewarded && (
                        <Chip size="sm" color="secondary" variant="flat">
                          1st purchase · {onPurchase} coins
                        </Chip>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Wallet ledger */}
      {activeTab === 'ledger' && (
        <section className={`${panel} space-y-3 p-5 md:p-6`}>
          <h3 className="text-lg font-bold">Coin history</h3>
          {(dashboard?.ledger?.entries || []).length === 0 ? (
            <p className="py-10 text-center text-sm text-default-500">No wallet transactions yet.</p>
          ) : (
            <>
              <ul className="divide-y divide-divider">
                {dashboard.ledger.entries.map((entry) => {
                  const isPositive = entry.amount > 0;
                  return (
                    <li key={entry._id} className="flex items-center gap-3 py-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isPositive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-400'}`}>
                        {isPositive ? <FaArrowDown /> : <FaArrowUp />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{entry.description || entry.source}</p>
                        <p className="mt-0.5 text-xs text-default-500">
                          {new Date(entry.createdAt).toLocaleString()} · <span className="capitalize">{entry.walletType}</span> wallet
                        </p>
                      </div>
                      <span className={`whitespace-nowrap text-sm font-bold tabular-nums ${isPositive ? 'text-green-500' : 'text-red-400'}`}>
                        {isPositive ? `+${entry.amount.toLocaleString()}` : entry.amount.toLocaleString()}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <Pager page={ledgerPage} totalPages={dashboard?.ledger?.pagination?.totalPages ?? 1} onChange={setLedgerPage} />
            </>
          )}
        </section>
      )}
    </div>
  );
}