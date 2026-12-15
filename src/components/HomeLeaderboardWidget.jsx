import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody } from '@heroui/card';
import { Button } from '@heroui/button';
import { Avatar } from '@heroui/avatar';
import { Chip } from '@heroui/chip';
import { FaTrophy, FaCrown } from 'react-icons/fa';
import api from '../api/axiosInstance';

export default function HomeLeaderboardWidget() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api
      .get('/rewards/leaderboard?limit=5')
      .then((res) => {
        if (isMounted) setData(res.data.data);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  if (!data || !data.rankings || data.rankings.length === 0) return null;

  return (
		<div className="relative py-2.5 md:py-5 w-full">
			<section className="container mx-auto px-4">
				<Card className="border border-amber-500/30 bg-custom-striped-light dark:bg-custom-striped">
					<CardBody className="p-5 md:p-6 space-y-4">
						<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
							<div className="flex items-center gap-2.5">
								<FaTrophy className="text-2xl text-gold" />
								<div>
									<h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500">
										Monthly Top Readers ({data.month})
									</h2>
									<p className="text-xs text-gray-500">
										Top 5 readers win up to 1,000 bonus coins at month-end
									</p>
								</div>
							</div>
							<Button as={Link} to="/leaderboard" size="sm" color="warning" variant="flat">
								View Full Leaderboard
							</Button>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
							{data.rankings.map((entry) => (
								<div
									key={entry.userId}
									className="p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/60 dark:bg-gray-900/50 flex flex-col items-center text-center gap-2"
								>
									<div className="flex items-center gap-1 font-bold text-sm text-gold">
										{entry.rank === 1 ? <FaCrown /> : `#${entry.rank}`}
									</div>
									<Avatar src={entry.avatar} name={entry.username} size="md" isBordered />
									<p className="font-bold text-sm truncate w-full">{entry.username}</p>
									<p className="text-xs font-semibold text-cyan-500">
										{entry.points.toLocaleString('en-US')} pts
									</p>
									{entry.prizeCoins > 0 && (
										<Chip size="sm" color="warning" variant="flat">
											+{entry.prizeCoins.toLocaleString('en-US')} Coins
										</Chip>
									)}
								</div>
							))}
						</div>
					</CardBody>
				</Card>
			</section>
		</div>
  );
}