import { useEffect, useRef, useState } from 'react';
import api from '../api/axiosInstance';

/**
 * Tracks active dwell time (>= 30s while tab is visible) and scroll depth (>= 80% of chapter content),
 * then calls POST /rewards/chapters/:chapterId/mark-read once per chapter load.
 */
export function useChapterReadingTracker({
	chapterId,
	isEnabled,
	contentRef,
	onRewardEarned,
}) {
	const [rewardBanner, setRewardBanner] = useState(null);

	const activeSecondsRef = useRef(0);
	const maxScrollRef = useRef(0);
	const hasSubmittedRef = useRef(false);
	const isSubmittingRef = useRef(false);
	const onRewardEarnedRef = useRef(onRewardEarned);

	useEffect(() => {
		onRewardEarnedRef.current = onRewardEarned;
	}, [onRewardEarned]);

	useEffect(() => {
		// Reset tracking whenever chapter changes or tracking toggles
		activeSecondsRef.current = 0;
		maxScrollRef.current = 0;
		hasSubmittedRef.current = false;
		isSubmittingRef.current = false;
		setRewardBanner(null);

		if (!chapterId || !isEnabled) return;

		const trySubmitRead = async () => {
			if (hasSubmittedRef.current || isSubmittingRef.current) return;
			if (activeSecondsRef.current < 30 || maxScrollRef.current < 80) return;

			isSubmittingRef.current = true;
			try {
				const res = await api.post(`/rewards/chapters/${chapterId}/mark-read`, {
					scrollPercentage: Math.min(100, Math.round(maxScrollRef.current)),
					activeSeconds: activeSecondsRef.current,
				});

				hasSubmittedRef.current = true;
				const rewardsGranted = res.data?.data?.rewardsGranted || [];

				if (rewardsGranted.length > 0) {
					const totalEarned = rewardsGranted.reduce((sum, r) => sum + (r.coinsEarned || 0), 0);
					const labels = rewardsGranted.map((r) =>
						r.type === 'NOVEL_COMPLETION'
							? `Novel Completed (+${r.coinsEarned} bonus coins)`
							: `${r.milestone}-Chapter Milestone (+${r.coinsEarned} bonus coins)`
					);

					setRewardBanner({
						totalEarned,
						details: labels.join(' • '),
					});

					if (onRewardEarnedRef.current) {
						onRewardEarnedRef.current(res.data.data);
					}
				}
			} catch (err) {
				// If 400 (threshold edge case), allow retry on next tick; otherwise stop retrying
				if (err.response?.status !== 400) {
					hasSubmittedRef.current = true;
				}
			} finally {
				isSubmittingRef.current = false;
			}
		};

		const computeScrollPercentage = () => {
			const el = contentRef?.current;
			if (!el) return;

			const rect = el.getBoundingClientRect();
			const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
			const elementTop = window.scrollY + rect.top;
			const elementHeight = el.offsetHeight;

			if (elementHeight <= 0) return;

			// Short chapter that fits entirely in viewport on load
			if (rect.top >= 0 && rect.bottom <= viewportHeight) {
				maxScrollRef.current = 100;
				return;
			}

			const scrolledPastTop = window.scrollY + viewportHeight - elementTop;
			const pct = Math.max(0, Math.min(100, (scrolledPastTop / elementHeight) * 100));
			if (pct > maxScrollRef.current) {
				maxScrollRef.current = pct;
			}
		};

		const handleScroll = () => {
			computeScrollPercentage();
			trySubmitRead();
		};

		// Initial check in case chapter is short or already scrolled
		computeScrollPercentage();

		window.addEventListener('scroll', handleScroll, { passive: true });
		window.addEventListener('resize', handleScroll, { passive: true });

		const intervalId = setInterval(() => {
			if (document.visibilityState === 'visible') {
				activeSecondsRef.current += 1;
				computeScrollPercentage();
				trySubmitRead();
			}
		}, 1000);

		return () => {
			window.removeEventListener('scroll', handleScroll);
			window.removeEventListener('resize', handleScroll);
			clearInterval(intervalId);
		};
	}, [chapterId, isEnabled, contentRef]);

	return {
		rewardBanner,
		dismissRewardBanner: () => setRewardBanner(null),
	};
}