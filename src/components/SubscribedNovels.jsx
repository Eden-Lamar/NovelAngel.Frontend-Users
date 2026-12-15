import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { startCase, capitalize } from "lodash";
import { FaBookOpen } from "react-icons/fa";
import { MdNotificationsActive, MdNotificationsOff } from "react-icons/md";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Skeleton } from "@heroui/skeleton";
import api from "../api/axiosInstance";

function SubscribedNovels() {
	const [novels, setNovels] = useState([]);
	const [loading, setLoading] = useState(true);
	const [togglingIds, setTogglingIds] = useState({});
	const [error, setError] = useState(null);
	// Add state for tracking which novel just rang:
const [recentlyActivatedIds, setRecentlyActivatedIds] = useState({});

	useEffect(() => {
		const fetchSubscribedBooks = async () => {
			setLoading(true);
			try {
				const res = await api.get("/user/subscribed-books");
				setNovels(res.data?.data || []);
				setError(null);
			} catch (err) {
				setError(err.response?.data?.message || "Failed to load email subscriptions.");
			} finally {
				setLoading(false);
			}
		};

		fetchSubscribedBooks();
	}, []);

const handleToggleAlert = async (bookId, currentReceivingState) => {
		if (togglingIds[bookId]) return;

		const nextSubscribe = !currentReceivingState;
		const targetNovel = novels.find((n) => n.bookId === bookId);
		if (!targetNovel) return;

		const reached80Percent =
			targetNovel.totalChapters >= 3 &&
			targetNovel.readCount >= Math.ceil(targetNovel.totalChapters * 0.8);

		// Save snapshot for clean rollback if request fails
		const previousNovels = [...novels];

		// Optimistic UI update: remove immediately if turning off below 80%, otherwise mark Muted
		if (!nextSubscribe && !reached80Percent) {
			setNovels((prev) => prev.filter((novel) => novel.bookId !== bookId));
		} else {
			setNovels((prev) =>
				prev.map((novel) =>
					novel.bookId === bookId
						? {
								...novel,
								isSubscribed: nextSubscribe ? true : novel.isSubscribed,
								isMuted: !nextSubscribe,
								isReceivingAlerts: nextSubscribe,
						  }
						: novel
				)
			);
		}

		setRecentlyActivatedIds((prev) => ({ ...prev, [bookId]: nextSubscribe }));
		setTogglingIds((prev) => ({ ...prev, [bookId]: true }));

		try {
			const res = await api.patch(`/books/${bookId}/notifications`, {
				subscribe: nextSubscribe,
			});
			const updated = res.data?.data;

			// Sync with authoritative backend flags
			if (!updated?.isSubscribed && !updated?.isMuted) {
				setNovels((prev) => prev.filter((novel) => novel.bookId !== bookId));
			} else {
				setNovels((prev) =>
					prev.map((novel) =>
						novel.bookId === bookId
							? {
									...novel,
									isSubscribed: Boolean(updated?.isSubscribed),
									isMuted: Boolean(updated?.isMuted),
									isReceivingAlerts: Boolean(updated?.isReceivingAlerts),
							  }
							: novel
					)
				);
			}
		} catch (err) {
			// Revert snapshot on network/server failure
			setNovels(previousNovels);
			setError(err.response?.data?.message || "Unable to update notification preference.");
		} finally {
			setTogglingIds((prev) => ({ ...prev, [bookId]: false }));
		}
	};

	if (loading) {
		return (
			<div className="flex flex-nowrap gap-3 overflow-x-auto pb-2">
				{[1, 2, 3].map((i) => (
				<Card
						key={i}
						className="w-[260px] sm:w-[290px] shrink-0 bg-gray-50 dark:bg-[#0f1419] border border-gray-800"
					>
						<CardBody className="flex flex-row items-center gap-3 p-3 overflow-hidden">
							<Skeleton className="w-14 h-14 rounded-full shrink-0" />
							<div className="flex-1 min-w-0 space-y-2">
								<Skeleton className="h-3.5 w-3/4 rounded-full" />
								<Skeleton className="h-3 w-1/2 rounded-full" />
							</div>
							<Skeleton className="w-9 h-9 rounded-full shrink-0" />
						</CardBody>
					</Card>
				))}
			</div>
		);
	}

return (
		<div className="space-y-3">
			<div className="flex items-center justify-between gap-2">
				<div>
					<h3 className="text-lg font-bold text-gray-900 dark:text-white">
						Chapter Email Alerts
					</h3>
					<p className="text-xs text-gray-500 dark:text-gray-400">
						Novels you follow automatically at 80% progress or subscribe to manually.
					</p>
				</div>
				<Chip size="sm" variant="flat" color="warning" className="shrink-0">
					{novels.filter((n) => n.isReceivingAlerts).length} Active
				</Chip>
			</div>

			{error && (
				<p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
					{error}
				</p>
			)}

			{novels.length === 0 ? (
				<Card className="bg-gray-50 dark:bg-[#0f1419] border border-gray-200 dark:border-gray-800">
					<CardBody className="py-8 text-center space-y-2">
						<FaBookOpen className="mx-auto text-2xl text-cyan-500/70" />
						<p className="text-sm text-gray-600 dark:text-gray-300 font-medium">
							No novel email alerts yet
						</p>
						<p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
							Read at least 80% of any ongoing novel, or click the bell icon on a novel&apos;s page to get notified when new chapters release.
						</p>
					</CardBody>
				</Card>
			) : (
				<div className="flex flex-nowrap gap-3 overflow-x-auto pb-2">
					{novels.map((novel) => (
						<Card
							key={novel.bookId}
							className="w-[260px] sm:w-[290px] shrink-0 bg-gray-50 dark:bg-[#0f1419] border border-gray-200 dark:border-gray-800 hover:border-cyan-500/50 transition-colors"
						>
							<CardBody className="flex flex-row items-center gap-3 p-3 overflow-hidden">
								{/* Circular Cover Avatar */}
								<Link
									to={`/book/${novel.slug || novel.bookId}`}
									className="w-16 h-16 rounded-full overflow-hidden shrink-0 border border-cyan-500/40 bg-gray-800 group"
								>
									<img
										src={novel.bookImage}
										alt={novel.title}
										className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-300"
									/>
								</Link>

								{/* Title & Progress (min-w-0 prevents card overflow) */}
								<div className="flex-1 min-w-0">
									<Link
										to={`/book/${novel.slug || novel.bookId}`}
										className="block text-sm font-semibold text-gray-900 dark:text-white truncate hover:text-cyan-400 transition-colors"
										title={startCase(novel.title)}
									>
										{startCase(novel.title)}
									</Link>
									<p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
										{novel.readCount}/{novel.totalChapters} ch • {capitalize(novel.status)}
									</p>
								</div>

								{/* Bell Toggle Button */}
								<Button
									size="sm"
									isIconOnly
									radius="full"
									color={novel.isReceivingAlerts ? "warning" : "default"}
									variant={novel.isReceivingAlerts ? "faded" : "bordered"}
									aria-label={
										novel.isReceivingAlerts
											? "Mute chapter email alerts"
											: "Enable chapter email alerts"
									}
									onClick={() =>
										handleToggleAlert(novel.bookId, novel.isReceivingAlerts)
									}
									className="shrink-0"
								>
									{novel.isReceivingAlerts ? (
										<MdNotificationsActive
											onAnimationEnd={() =>
												setRecentlyActivatedIds((prev) => ({
													...prev,
													[novel.bookId]: false,
												}))
											}
											className={`text-blue-400 text-xl ${
												recentlyActivatedIds[novel.bookId]
													? "animate__animated animate__swing"
													: ""
											}`}
										/>
									) : (
										<MdNotificationsOff className="text-gray-400 text-xl" />
									)}
								</Button>
							</CardBody>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}

export default SubscribedNovels;