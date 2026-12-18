import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody } from '@heroui/card';
import { Button } from '@heroui/button';
import { Chip } from '@heroui/chip';
import { Progress } from '@heroui/progress';
import { Skeleton } from '@heroui/skeleton';
import { Avatar } from '@heroui/avatar';
import { GiTwoCoins } from 'react-icons/gi';
import {
  FaCalendarCheck,
  FaTrophy,
  FaUserFriends,
  FaBookReader,
  FaHistory,
  FaCopy,
  FaCheck,
  FaExclamationTriangle,
} from 'react-icons/fa';
import api from '../api/axiosInstance';
import { useAuth } from '../context/useAuth';
import AlertMessage from '../components/AlertMessage';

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
      <div className="container mx-auto px-4 py-16 max-w-xl text-center space-y-4">
        <FaTrophy className="text-5xl text-gold mx-auto" />
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500">
          Novel Angel Rewards Hub
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Log in or create an account to earn daily check-in coins, unlock reading milestones, invite friends, and climb the monthly leaderboard.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button as={Link} to="/login" color="primary" variant="flat">
            Login
          </Button>
          <Button as={Link} to="/signup" color="warning">
            Create Account
          </Button>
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

  return (
    <div className="container mx-auto px-3 md:px-8 py-8 max-w-7xl space-y-6">
      {error && <AlertMessage message={error} onClose={() => setError(null)} />}

      {successMsg && (
        <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/40 text-green-500 flex items-center justify-between text-sm font-medium">
          <span>🎉 {successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="font-bold ml-4">
            ✕
          </button>
        </div>
      )}

      {/* Header + Dual Wallet Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-erica font-normal text-4xl md:text-5xl tracking-wide">Rewards</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Earn bonus coins through daily check-ins, reading milestones, referrals, and monthly rankings.
          </p>
        </div>

        {loading && !dashboard ? (
          <Skeleton className="h-20 w-full md:w-80 rounded-xl" />
        ) : (
          <div className="flex flex-wrap gap-3">
            <Card className="border border-amber-500/40 bg-amber-500/5">
              <CardBody className="px-4 py-3 flex flex-row items-center gap-3">
                <GiTwoCoins className="text-2xl text-gold" />
                <div>
                  <p className="text-xs text-gray-500">Purchased Coins</p>
                  <p className="text-lg font-bold text-gold">
                    {(dashboard?.balances?.purchasedCoins ?? auth?.user?.coinBalance ?? 0).toLocaleString()}
                  </p>
                </div>
              </CardBody>
            </Card>

            <Card className="border border-cyan-500/40 bg-cyan-500/5">
              <CardBody className="px-4 py-3 flex flex-row items-center gap-3">
                <GiTwoCoins className="text-2xl text-cyan-500" />
                <div>
                  <p className="text-xs text-gray-500">Bonus Coins</p>
                  <p className="text-lg font-bold text-cyan-500">
                    {(dashboard?.balances?.bonusCoins ?? auth?.user?.bonusCoinBalance ?? 0).toLocaleString()}
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>
        )}
      </div>

      {/* Expiring Bonus Coins Notice */}
      {dashboard?.expiryNotice?.expiringAmount > 0 && dashboard?.expiryNotice?.expiresAt && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-500">
          <div className="flex items-center gap-2">
            <FaExclamationTriangle className="text-base flex-shrink-0" />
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
          <Button as={Link} to="/novels" size="sm" color="warning" variant="flat">
            Browse Novels
          </Button>
        </div>
      )}

      {/* Daily Check-In 7-Day Streak Card */}
      <Card className="border border-cyan-500/30 shadow-md">
        <CardBody className="p-5 md:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center">
                <FaCalendarCheck className="text-cyan-500 text-lg" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Daily Check-In Streak</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Current Streak: <strong className="text-cyan-500">{currentStreak} day(s)</strong> • Best:{' '}
                  <strong>{dashboard?.checkIn?.highestStreak || 0} day(s)</strong> (Resets at 00:00 NY Time)
                </p>
              </div>
            </div>

            <Button
              color={claimedToday ? 'success' : 'warning'}
              variant={claimedToday ? 'flat' : 'solid'}
              isDisabled={claimedToday || loading}
              isLoading={checkInLoading}
              onPress={handleDailyCheckIn}
              className="font-semibold"
            >
              {claimedToday
                ? '✓ Claimed Today'
                : `Claim Day ${nextClaimDay} (+${checkInSchedule[nextClaimDay - 1]} Bonus Coins)`}
            </Button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
            {checkInSchedule.map((coins, idx) => {
              const dayNum = idx + 1;
              const isCompleted = claimedToday
                ? dayNum <= cycleDay
                : dayNum <= (currentStreak % 7);
              const isTodayTarget = !claimedToday && dayNum === nextClaimDay;

              return (
                <div
                  key={dayNum}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    isCompleted
                      ? 'bg-green-500/10 border-green-500/50 text-green-500'
                      : isTodayTarget
                      ? 'bg-amber-500/15 border-amber-500 scale-[1.02]'
                      : 'bg-gray-100/60 dark:bg-gray-800/40 border-gray-200 dark:border-gray-700 text-gray-500'
                  }`}
                >
                  <p className="text-xs font-semibold">Day {dayNum}</p>
                  <div className="my-1.5 flex items-center justify-center gap-1 font-bold text-sm">
                    <GiTwoCoins className={isCompleted ? 'text-green-500' : 'text-gold'} />
                    <span>+{coins}</span>
                  </div>
                  <p className="text-[10px] uppercase tracking-wider">
                    {isCompleted ? 'Done' : isTodayTarget ? 'Today' : dayNum === 7 ? '+10 Pts' : 'Locked'}
                  </p>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-gray-200/70 dark:bg-[#1a1b23]">
        {[
          { id: 'milestones', label: 'Reading Milestones', icon: <FaBookReader /> },
          { id: 'referrals', label: 'Invite Friends', icon: <FaUserFriends /> },
          { id: 'ledger', label: 'Coin History', icon: <FaHistory /> },
        ].map((tab) => (
          <Button
            key={tab.id}
            size="sm"
            variant={activeTab === tab.id ? 'solid' : 'light'}
            className={`flex-1 min-w-[140px] font-semibold ${
              activeTab === tab.id ? 'bg-cyan-500 text-black' : ''
            }`}
            startContent={tab.icon}
            onPress={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </Button>
        ))}

          <Button
            as={Link}
            to="/leaderboard"
            size="sm"
            variant="flat"
            color="warning"
            className="flex-1 min-w-[140px] font-semibold"
            startContent={<FaTrophy />}
          >
            Leaderboard
          </Button>
      </div>

      {/* TAB 1: READING MILESTONES */}
      {activeTab === 'milestones' && (
        <div className="space-y-4">
          <Card>
            <CardBody className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold">Per-Novel Premium Reading Milestones</h3>
                  <p className="text-xs text-gray-500">
                    Read a premium chapter to count toward milestones and novel completion bonuses.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(dashboard?.rules?.readingMilestones || []).map((m) => (
                    <Chip key={m.chaptersRequired} size="sm" variant="flat" color="warning">
                      {m.chaptersRequired} Ch → +{m.rewardCoins}
                    </Chip>
                  ))}
                </div>
              </div>

              {loading && !dashboard ? (
                <Skeleton className="h-32 w-full rounded-xl" />
              ) : (dashboard?.novelProgress || []).length === 0 ? (
                <div className="text-center py-10 text-gray-500 space-y-3">
                  <p>You haven't recorded any premium chapter reads yet.</p>
                  <Button as={Link} to="/novels" color="primary" variant="flat" size="sm">
                    Start Reading Novels
                  </Button>
                </div>
              ) : (
                <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dashboard.novelProgress.map((item) => {
                    const count = item.uniquePremiumChaptersRead || 0;
                    const nextMilestone = item.nextMilestone;
                    const target = nextMilestone ? nextMilestone.chaptersRequired : 200;
                    const pct = Math.min(100, Math.round((count / target) * 100));

                    return (
                      <div
                        key={item.bookId}
                        className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex gap-3.5 items-center"
                      >
                        {item.bookImage && (
                          <img
                            src={item.bookImage}
                            alt={item.title}
                            className="w-14 h-20 object-cover rounded-lg flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/book/${item.slug || item.bookId}`}
                              className="font-bold text-sm hover:text-gold truncate"
                            >
                              {item.title}
                            </Link>
                            {item.completionRewardClaimed && (
                              <Chip size="sm" color="success" variant="flat">
                                Completed
                              </Chip>
                            )}
                          </div>

                          <Progress
                            size="sm"
                            color="warning"
                            value={pct}
                            aria-label="Milestone progress"
                          />

                          <div className="flex justify-between text-xs text-gray-500">
                            <span>{count} premium chapters read</span>
                            <span>
                              {nextMilestone
                                ? `Next: ${nextMilestone.chaptersRequired} (+${nextMilestone.rewardCoins} coins)`
                                : 'All milestones unlocked!'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {(dashboard?.novelProgressPagination?.totalPages ?? 1) > 1 && (
                    <div className="flex justify-center gap-2 pt-3">
                      <Button
                        size="sm"
                        variant="flat"
                        isDisabled={progressPage <= 1}
                        onPress={() => setProgressPage((p) => p - 1)}
                      >
                        Previous
                      </Button>
                      <span className="text-xs self-center text-gray-500">
                        Page {progressPage} of {dashboard.novelProgressPagination.totalPages}
                      </span>
                      <Button
                        size="sm"
                        variant="flat"
                        isDisabled={progressPage >= dashboard.novelProgressPagination.totalPages}
                        onPress={() => setProgressPage((p) => p + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              )}
            </CardBody>
          </Card>
        </div>
      )}

      {/* TAB 2: REFERRALS */}
      {activeTab === 'referrals' && (
        <div className="space-y-4">
          <Card className="border border-amber-500/30">
            <CardBody className="p-5 md:p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-gold">Invite Friends & Earn Bonus Coins</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Earn <strong>+{referrals?.rewardsConfig?.referrerOnRegister ?? 20} coins</strong> (+5 leaderboard pts) when a friend signs up & verifies their email, plus{' '}
                    <strong>+{referrals?.rewardsConfig?.referrerOnFirstPurchase ?? 50} coins</strong> (+20 pts) on their first coin purchase
                  </p>
                </div>
                <Chip color="primary" variant="flat">
                  Monthly Cap: {referrals?.monthlyCap?.used ?? 0} / {referrals?.monthlyCap?.limit ?? 10} verified
                </Chip>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={referralUrl}
                  className="flex-1 px-3.5 py-2 rounded-lg text-sm bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 font-mono"
                />
                <Button
                  color={copiedLink ? 'success' : 'warning'}
                  startContent={copiedLink ? <FaCheck /> : <FaCopy />}
                  onPress={handleCopyReferral}
                >
                  {copiedLink ? 'Copied!' : 'Copy Invite Link'}
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="p-5 space-y-3">
              <h4 className="font-bold text-base">Your Invited Friends</h4>
              {(referrals?.referrals || []).length === 0 ? (
                <p className="text-sm text-gray-500 py-6 text-center">
                  No referrals yet. Share your link above to start earning!
                </p>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-800">
                  {referrals.referrals.map((ref) => (
                    <div key={ref.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm">{ref.username || 'Reader'}</p>
                        <p className="text-xs text-gray-500">
                          Joined {new Date(ref.joinedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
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
                            ? `Verified (+${referrals?.rewardsConfig?.referrerOnRegister ?? 20})`
                            : ref.status === 'pending_verification'
                            ? 'Pending Email'
                            : 'Cap Reached'}
                        </Chip>
                        {ref.firstPurchaseRewarded && (
                          <Chip size="sm" color="secondary" variant="flat">
                            1st Purchase (+{referrals?.rewardsConfig?.referrerOnFirstPurchase ?? 50})
                          </Chip>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      )}



      {/* TAB 4: WALLET LEDGER */}
      {activeTab === 'ledger' && (
        <Card>
          <CardBody className="p-5 space-y-4">
            <h3 className="font-bold text-lg">Coin Transaction History</h3>
            {(dashboard?.ledger?.entries || []).length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">No wallet transactions yet.</p>
            ) : (
              <>
                <div className="divide-y divide-gray-200 dark:divide-gray-800">
                  {dashboard.ledger.entries.map((entry) => {
                    const isPositive = entry.amount > 0;
                    return (
                      <div key={entry._id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {entry.description || entry.source}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                            <span>{new Date(entry.createdAt).toLocaleString()}</span>
                            <span>•</span>
                            <span className="capitalize">{entry.walletType} wallet</span>
                          </div>
                        </div>
                        <span
                          className={`font-bold text-sm whitespace-nowrap ${
                            isPositive ? 'text-green-500' : 'text-red-400'
                          }`}
                        >
                          {isPositive ? `+${entry.amount}` : entry.amount}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {(dashboard?.ledger?.pagination?.totalPages ?? 1) > 1 && (
                  <div className="flex justify-center gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="flat"
                      isDisabled={ledgerPage <= 1}
                      onPress={() => setLedgerPage((p) => p - 1)}
                    >
                      Previous
                    </Button>
                    <span className="text-xs self-center text-gray-500">
                      Page {ledgerPage} of {dashboard.ledger.pagination.totalPages}
                    </span>
                    <Button
                      size="sm"
                      variant="flat"
                      isDisabled={ledgerPage >= dashboard.ledger.pagination.totalPages}
                      onPress={() => setLedgerPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}