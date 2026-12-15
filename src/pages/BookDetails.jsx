import { useState, useEffect, useRef } from "react";
import api from '../api/axiosInstance';
import { startCase, truncate, capitalize } from 'lodash';
import { useParams, Link, useNavigate } from "react-router-dom";
import { FaHeart, FaRegEye, FaBookOpen, FaBookReader, FaLock, FaBookmark, FaLockOpen, FaPlay } from "react-icons/fa";
import { IoIosShareAlt } from "react-icons/io";
import { RiArrowDownWideFill } from "react-icons/ri";
import { GiTwoCoins } from "react-icons/gi";
import { GrDownload } from "react-icons/gr";
import { PiSortAscendingBold , PiSortDescendingBold   } from "react-icons/pi";
import { MdNotificationsActive, MdNotificationsOff } from "react-icons/md";
import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Card, CardBody } from "@heroui/card";
import { Skeleton } from "@heroui/skeleton";
import { Tooltip } from "@heroui/tooltip";
// import {Link} from "@heroui/link";
import AlertMessage from "../components/AlertMessage";
import BookComments from '../components/BookComments';
import BookRecommendations from '../components/BookRecommendations';
import { useAuth } from "../context/useAuth";
import 'animate.css';
import { getCountryFlagCode } from "../helperFunction";

function BookDetails() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [activeTab, setActiveTab] = useState('chapters');
    const [isLiked, setIsLiked] = useState(false);
    const [isBookmarked, setIsBookmarked] = useState(false);
		const [isSubscribedToAlerts, setIsSubscribedToAlerts] = useState(false);
    const [isTogglingAlert, setIsTogglingAlert] = useState(false);
		const [justActivatedBell, setJustActivatedBell] = useState(false);

		// State to store the specific chapter the user left off at
    const [lastReadChapter, setLastReadChapter] = useState(null);
    
    const { auth, isAuthenticated } = useAuth(); // Set to null for anonymous access
		// console.log("auth in BookDetails:", auth);
		const isAdminUser = auth?.user?.role === 'admin';

		// Refs for floating button logic
		const startReadingButtonRef = useRef(null); // The static button in the UI
		// const bottomSentinelRef = useRef(null);  // The marker at the bottom of the page

		const [showFloatingButton, setShowFloatingButton] = useState(false);
		// const [stopFloating, setStopFloating] = useState(false); 
		// console.log(navigate)

		// State for Chapter Sorting (true = Descending/Newest first)
    const [isSortDesc, setIsSortDesc] = useState(true);

    // Fetch book details & User Progress
    useEffect(() => {
        const fetchBookData  = async () => {
            setLoading(true);
						// ---------------------------------------------------------
            //  Explicitly reset progress state every time 
            // the ID changes or auth status changes.
            // ---------------------------------------------------------
            setLastReadChapter(null);
						setIsSubscribedToAlerts(false);
            try {
							// 1. Fetch book first using the slug
							const bookRes = await api.get(`/books/${slug}`);
							const fetchedBook = bookRes.data.data;
							
							// --- NEW: Instantly redirect to the slug URL if they are using an old ID ---
							if (fetchedBook.slug && slug !== fetchedBook.slug) {
								navigate(`/book/${fetchedBook.slug}`, { replace: true });
								return; // Stop running here; the new URL will automatically trigger a fresh load
							}

							setBook(fetchedBook);

							// 2. Extract real ID to use for auth-dependent endpoints
							const bookId = fetchedBook._id;
							
							// 3. Conditionally fetch like/bookmark/progress if logged in
								if (isAuthenticated) {
									const promises = [
										api.get(`/books/${bookId}/like-status`),
										api.get(`/books/${bookId}/bookmark-status`),
										// Fetch continue reading list to check progress
										api.get('/user/continue-reading'),
										api.get(`/books/${bookId}/notifications`),
									];

									// Fetch book details, like status, bookmark status, and continue reading list in parallel
									const results = await Promise.allSettled(promises);
									const likeRes = results[0];
									const bookmarkRes = results[1];
									const progressRes = results[2];
									const notificationRes = results[3];
									// if (bookRes.status === "fulfilled") setBook(bookRes.value.data.data);
									if (likeRes?.status === "fulfilled") setIsLiked(likeRes.value.data.isLiked);
									if (bookmarkRes?.status === "fulfilled") setIsBookmarked(bookmarkRes.value.data.isBookmarked);
	
									// Process Reading Progress
									if (progressRes?.status === "fulfilled") {
											const continueList = progressRes.value.data.data || [];
											// Find if THIS book is in the list
											const currentProgress = continueList.find(item => item.bookId === bookId);
											if (currentProgress && currentProgress.lastChapter) {
													setLastReadChapter(currentProgress.lastChapter);
											}
									}
									if (notificationRes?.status === "fulfilled") {
                        setIsSubscribedToAlerts(
                            Boolean(notificationRes.value.data?.data?.isReceivingAlerts)
                        );
									}
								}
								
	
                setError(null);
            } catch (err) {
                const errorMessage = err.response?.data?.message || "Failed to load book details.";
                setError(errorMessage);
                console.error("Error fetching book details:", errorMessage);
            } finally {
                setLoading(false);
            }
        };
        fetchBookData();
    }, [slug, isAuthenticated, navigate]);

		// Handle Floating Button Visibility & Latching
    useEffect(() => {
			const button = startReadingButtonRef.current;
        if (!button) return;

        const topObserver = new IntersectionObserver(
            ([entry]) => {
                // Show floating button when static button is NOT visible
                setShowFloatingButton(!entry.isIntersecting);
            },
            { threshold: 0 }
        );

        topObserver.observe(button);
        return () => topObserver.disconnect();
			
		}, [book]); // Re-run when book loads


		// Dynamically update tab title
		useEffect(() => {
			if (loading) {
				document.title = "Loading Book… | Novel Angel";
			} else if (book?.title) {
				document.title = `${startCase(book.title)} | Novel Angel`;
			} else {
				document.title = "Book Not Found | Novel Angel";
			}
		}, [loading, book?.title]);
				
    // Toggle Like (requires authentication)
    const handleToggleLike = async () => {
        if (!isAuthenticated) {
            setError("Please log in to like this book.");
            // TODO: Navigate to login when auth is implemented
            // navigate('/login', { state: { from: `/book/${id}` } });
            return;
        }

				// Optimistically update UI
				const prevLiked = isLiked;
				const prevLikeCount = book.likeCount || 0;
				const newLiked = !prevLiked;
				const newLikeCount = prevLikeCount + (newLiked ? 1 : -1);
				
				setIsLiked(newLiked);
				setBook((prev) => ({ ...prev, likeCount: newLikeCount }));
        
				try {
					await api.post(`/books/${book._id}/toggle-like`);
				} catch (err) {
					// Revert on failure
					setIsLiked(prevLiked);
					setBook((prev) => ({ ...prev, likeCount: prevLikeCount }));
					setError(err.response?.data?.message || "Unable to like this book.");
				} 
    };
    
    // Toggle Bookmark (requires authentication)
    const handleToggleBookmark = async () => {
        if (!isAuthenticated) {
            setError("Please log in to bookmark this book.");
            // TODO: Navigate to login when auth is implemented
            // navigate('/login', { state: { from: `/book/${id}` } });
            return;
        }
        
				// Optimistically update UI
				const prevBookmarked = isBookmarked;
				setIsBookmarked(!prevBookmarked);

				try {
					await api.post(`/books/${book._id}/toggle-bookmark`);
				} catch (err) {
					// Revert on failure
					setIsBookmarked(prevBookmarked);
					setError(err.response?.data?.message || "Unable to bookmark this book.");
				}
    };

		// Toggle Chapter Email Notifications (requires reader authentication)
    const handleToggleNotifications = async () => {
        if (!isAuthenticated) {
            setError("Please log in to manage chapter email alerts.");
            return;
        }

        if (isAdminUser) {
            setError("Admin accounts do not receive reader chapter alerts.");
            return;
        }

        if (isTogglingAlert) return;

        const prevSubscribed = isSubscribedToAlerts;
        const nextSubscribed = !prevSubscribed;

        // Optimistically update UI + trigger bell ring only when turning ON
        setIsSubscribedToAlerts(nextSubscribed);
				setJustActivatedBell(nextSubscribed);
        setIsTogglingAlert(true);

        try {
            const res = await api.patch(`/books/${book._id}/notifications`, {
                subscribe: nextSubscribed,
            });
            setIsSubscribedToAlerts(Boolean(res.data?.data?.isReceivingAlerts));
        } catch (err) {
            // Revert on failure
            setIsSubscribedToAlerts(prevSubscribed);
            setError(err.response?.data?.message || "Unable to update notification settings.");
        } finally {
            setIsTogglingAlert(false);
        }
    };

		const handleShare = async () => {
			if (!book) return;

			const shareData = {
				title: book.title,
				text: `Check out this novel: ${book.title}`,
				url: window.location.href,
			};

			try {
				if (navigator.share) {
					await navigator.share(shareData);
				} else {
					// fallback: copy link to clipboard
					await navigator.clipboard.writeText(shareData.url);
					setError("Link copied to clipboard!");
				}
			} catch (err) {
				console.error("Error sharing:", err);
			}
		};


    // Calculate free and locked chapters
    const getChapterStats = (chapters) => {
        const free = chapters.filter(ch => ch.isLocked === false).length;
        const locked = chapters.length - free;
        return { free, locked };
    };

    // Format release date
    const formatDate = (date) => {
        const fullDate = new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        const year = new Date(date).toLocaleDateString('en-US', {
            year: 'numeric'
        });
        return { fullDate, year };
    };

		// Helper to generate the correct read link
    const getReadLink = () => {
			// We now use book.slug and chapterNo instead of book._id and chapterId
			const targetSlug = book?.slug || book?._id; // Fallback just in case

        // Case 1: Continue Reading (User has progress)
        if (lastReadChapter) {
            return `/book/${targetSlug}/chapter/${lastReadChapter.number}`;
        }

        // Case 2: Start Reading (User has no progress, default to Chapter 1)
        if (book?.chapters?.length > 0) {
            // Find the chapter with the lowest number to ensure we start at the beginning
            const firstChapter = book.chapters[0];
            return `/book/${targetSlug}/chapter/${firstChapter.chapterNo}`;
        }

        // Case 3: Fallback (No chapters exist yet)
        return `/book/${targetSlug}/chapter/1`;
    };

		// NEW: Computed property for sorted chapters
    const sortedChapters = book?.chapters ? [...book.chapters].sort((a, b) => {
        return isSortDesc ? b.chapterNo - a.chapterNo : a.chapterNo - b.chapterNo;
    }) : [];

    return (
        <div className="container mx-auto px-2 md:px-10 py-8 min-h-screen">
            {/* Error Alert */}
            {error && (
							<AlertMessage message={error} onClose={() => setError(null)} />
            )}
						
            <div className="relative flex flex-col lg:flex-row gap-8">
                {/* Left Section: Image and Details */}
                <div className="w-full md:w-1/3 md:sticky md:top-20 flex flex-col gap-4 md:self-start ">
                    {/* Book Image */}
                    {loading ? (
											<Skeleton className="relative h-[342.2px] md:h-[442.2px] w-[60%] md:w-[300px] aspect-[3/4] rounded-xl shadow-2xl group overflow-hidden self-center md:self-start" />
                    ) : book ? (
                        <div className="relative flex justify-center md:justify-start">
													{/* ────────  Ambient Blur Background (YouTube Music Style) (mobile only) top-1/2 w-full h-[120%]  ──────── */}
													<div className="absolute top-2/5 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9/12 h-4/5 md:hidden -z-10 pointer-events-none">
															<div className="relative w-full h-full ">
																<img
																		src={book.bookImage}
																		alt={book.title}
																		aria-hidden="true"
																		className="w-full h-full object-cover blur-lg saturate-200 opacity-70 dark:opacity-90"
																/>

																{/* A subtle dark overlay to ensure it doesn't get too bright in dark mode */}
																{/* <div className="absolute inset-0 bg-white/50 dark:bg-black/20 mix-blend-overlay rounded-full blur-3xl" /> */}
														</div>
													</div>

														{/* Book cover */}
														{/* Original container — keep overflow-hidden for image zoom */}
														<div className="relative w-[60%] md:w-[300px] aspect-[3/4] rounded-xl shadow-2xl group overflow-hidden bg-gray-200 dark:bg-gray-800">
															{/* Image is forced to fill container absolutely */}
															<img
																	src={book.bookImage}
																	alt={book.title}
																	decoding="async"
																	className="absolute inset-0 w-full h-full object-cover object-center transform transition-transform duration-300 ease-in-out group-hover:scale-105"
															/>
															{/* Gradient Overlay */}
															{/* <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-transparent bg-opacity-100"></div> */}

															{/* Gradient Overlay */}
															<div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.55)_0%,rgba(0,0,0,0.1)_25%,transparent_50%,rgba(0,0,0,0.1)_75%,rgba(0,0,0,0.55)_100%)]" />

															{/* Status Badge */}
															<Chip
																	color={book.status === 'ongoing' ? 'warning' : 'success'}
																	variant="flat"
																	className={`absolute top-4 left-4 uppercase font-bold ${book.status === "ongoing" ? "text-yellow-500" : "text-green-500" } backdrop-blur-md`}
															>
																	{capitalize(book.status)}
															</Chip>
																	
															{/* Stats */}
															<div className="flex justify-between absolute bottom-0 left-0 p-4 w-full">
																	<p className="text-gold text-lg flex items-center gap-2 font-semibold">
																			<FaHeart /> {book.likeCount || 0}
																	</p>
																	<p className="text-gray-300 text-lg flex items-center gap-2 font-semibold">
																			<FaRegEye /> {book.views || 0}
																	</p>
															</div>
                        </div>
											</div>
                    ) : null}

										{/* ---------------------------------------------------- */}
                    {/* Title placed here ONLY for mobile (md:hidden)   */}
                    {/* ---------------------------------------------------- */}
                    {!loading && book && (
                        <div className="md:hidden flex flex-col sm:flex-row items-center justify-between gap-4 my-2 px-2">
                            <h1 className="text-xl font-bold text-center sm:text-left text-gray-800 dark:text-gray-200 break-words flex-1">
                                {startCase(book.title)}
                            </h1>
                            {book?.buyMeACoffeeLink && (
                                <a 
                                    href={book.buyMeACoffeeLink} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="btn btn-sm btn-outline btn-warning glass-shimmer-effect w-full sm:w-auto flex items-center justify-center gap-2 whitespace-nowrap px-4"
                                >
                                    <GrDownload className="text-base" /> 
                                    <span>Buy Complete Ebook</span>
                                </a>
                            )}
                        </div>
                    )}

                    {/* Tags */}
                    {loading ? (
                        <div className="flex gap-2 flex-wrap">
                            <Skeleton className="h-6 w-16 rounded-full" />
                            <Skeleton className="h-6 w-24 rounded-full" />
                            <Skeleton className="h-6 w-20 rounded-full" />
                            <Skeleton className="h-6 w-18 rounded-full" />
                        </div>
                    ) : book ? (
                        <div className="flex gap-2 flex-wrap self-center md:self-start">
                            {book.tags.map((tag, index) => (
                                <Chip 
																	key={index} 
																	color="primary" 
																	variant="bordered" 
																	size="sm"
																	isPressable
																	onClick={() => navigate(`/novels?tags=${encodeURIComponent(tag)}`)}
																	className="cursor-pointer hover:bg-cyan-500/10 transition-all"
																	>
                                    {startCase(tag)}
                                </Chip>
                            ))}
                        </div>
                    ) : null}

                    {/* Book Details Card */}
                    {loading ? (
                        <Card className="w-[full]">
                            <CardBody className="gap-4">
															<div className="grid grid-cols-2 gap-4">
                                    {/* Mimic grid items */}
                                    <div className="space-y-2">
                                        <Skeleton className="h-3 w-3/4 rounded-full" />
                                        <Skeleton className="h-4 w-full rounded-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-3 w-3/4 rounded-full" />
                                        <Skeleton className="h-4 w-full rounded-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-3 w-3/4 rounded-full" />
                                        <Skeleton className="h-4 w-full rounded-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-3 w-3/4 rounded-full" />
                                        <Skeleton className="h-4 w-full rounded-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-3 w-3/4 rounded-full" />
                                        <Skeleton className="h-4 w-full rounded-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-3 w-3/4 rounded-full" />
                                        <Skeleton className="h-4 w-full rounded-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                    </div>
                                    <div className="">
                                        <Skeleton className="h-10 w-full rounded-xl" />
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    ) : book ? (
                        <Card
													
													className="bg-gray-50 dark:bg-[#0f1419] border border-cyan-500 shadow-md shadow-cyan-500/30">
                            <CardBody className=" p-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500 dark:text-[#afafaf]">Author</p>
                                        <p className="medium text-sm">{startCase(book.author)}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 dark:text-[#afafaf]">Released</p>
                                        <p className="medium text-sm">{formatDate(book.createdAt).year}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 dark:text-[#afafaf]">Chapters</p>
                                        <p className="medium text-sm">{book.chapters.length}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 dark:text-[#afafaf]">Free Chapters</p>
                                        <p className="medium text-sm text-amber-500">
                                            {getChapterStats(book.chapters).free}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 dark:text-[#afafaf]">Category</p>
                                        <p className="medium text-sm">{startCase(book.category)}</p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500 dark:text-[#afafaf]">Uploaded By</p>
                                        <p className="medium text-sm">{book.uploadedBy.username}</p>
                                    </div>


                                    <div className="">
                                        <div className="flex items-center">
                                            {book.country && (
                                                <img
                                                    src={`https://hatscripts.github.io/circle-flags/flags/${getCountryFlagCode(book.country)}.svg`}
                                                    alt={`${book.country} flag`}
                                                    className="w-8 h-8 rounded-full"
                                                    onError={(e) => {
                                                        e.target.src = 'https://hatscripts.github.io/circle-flags/flags/un.svg';
                                                    }}
                                                />
                                            )}
                                
                                        </div>
                                    </div>

																		{/* Start Reading button (inside card - Static) */}
																			<Button
																				ref={startReadingButtonRef}
																				as={Link}
																				to={getReadLink()}
																				variant="bordered"
																				size="md"
																				className="w-full border-cyan-500 text-cyan-500 force-cyan"
																				startContent={lastReadChapter ? <FaPlay /> : <FaBookOpen />}
																			>
																					{lastReadChapter ? `Continue: Ch. ${lastReadChapter.number}` : "Start Reading"}
																			</Button>
                                </div>                             
                            </CardBody>
                        </Card>
                    ) : null}

                   {/* Action Buttons (Bookmark, Like, Chapter Alerts Bell, Share) */}
                    {loading ? (
                        <div className="flex gap-2 justify-around">
                            <Skeleton className="w-10 h-10 rounded-lg" />
                            <Skeleton className="w-10 h-10 rounded-lg" />
                            <Skeleton className="w-10 h-10 rounded-lg" />
                            <Skeleton className="w-10 h-10 rounded-lg" />
                        </div>
                    ) : 
											book && (
                        <div className="flex justify-around items-center">
                            <Tooltip content={isBookmarked ? "Remove Bookmark" : "Bookmark Novel"}>
                                <Button
                                    color={isBookmarked ? 'success' : 'default'}
                                    variant={isBookmarked ? 'faded' : 'bordered'}
                                    isIconOnly
                                    aria-label="bookmark"
                                    onClick={handleToggleBookmark}
                                    isDisabled={!auth}
                                >
                                    <FaBookmark />
                                </Button>
                            </Tooltip>

                            <Tooltip content={isLiked ? "Unlike Novel" : "Like Novel"}>
                                <Button
                                    color={isLiked ? 'danger' : 'default'}
                                    variant={isLiked ? 'faded' : 'bordered'}
                                    isIconOnly
                                    aria-label="Like"
                                    onClick={handleToggleLike}
                                    isDisabled={!auth}
                                >
                                    <FaHeart />
                                </Button>
                            </Tooltip>

                            {/* Chapter Release Email Alert Toggle */}
                            {!isAdminUser && (
                                <Tooltip
                                    content={
                                        !auth
                                            ? "Log in to enable chapter email alerts"
                                            : isSubscribedToAlerts
                                            ? "Chapter email alerts ON (Click to mute)"
                                            : "Get email alerts for new chapters"
                                    }
                                >
                                    <Button
                                        color={isSubscribedToAlerts ? 'warning' : 'default'}
                                        variant={isSubscribedToAlerts ? 'faded' : 'bordered'}
                                        isIconOnly
                                        aria-label={
                                            isSubscribedToAlerts
                                                ? "Mute chapter email alerts"
                                                : "Enable chapter email alerts"
                                        }
                                        onClick={handleToggleNotifications}
                                        isDisabled={!auth || isTogglingAlert}
                                    >
                                        {isSubscribedToAlerts ? (
                                            <MdNotificationsActive 
																							onAnimationEnd={() => setJustActivatedBell(false)}
																							className={`text-blue-400 text-xl ${
																								justActivatedBell ? "animate__animated animate__swing" : ""
																						}`} />
                                        ) : (
                                            <MdNotificationsOff className="text-gray-400 text-xl" />
                                        )}
                                    </Button>
                                </Tooltip>
                            )}

                            <Tooltip content="Share Novel">
                                <Button
                                    color="default"
                                    variant="faded"
                                    isIconOnly
                                    aria-label="share"
                                    onClick={handleShare}
                                >
                                    <IoIosShareAlt className="text-lg" />
                                </Button>
                            </Tooltip>
                        </div>
													)}
                    
                </div>

								{/* Sentinel div for floating button visibility */}
								{/* <div ref={cardRef} style={{ height: '1px' }} /> */}

                {/* Right Section: Title and Tabs */}
							<div className="w-full lg:w-2/3 flex flex-col gap-5">
                <div className="">
                    {loading ? (
                        <Card className="w-full">
                            <CardBody className="gap-4">
                                <Skeleton className="h-8 w-2/3 rounded-2xl" />
                                <div className="flex gap-2 mb-4">
																	<Skeleton className="flex-1 h-8 rounded-lg" />
																	<Skeleton className="flex-1 h-8 rounded-lg" /> 
                                </div>
                              {/* Mimic summary content (default tab) */}
                                <div className="space-y-2">
                                    <Skeleton className="h-5 w-full rounded-full" />
                                    <Skeleton className="h-5 w-full rounded-full" />
                                    <Skeleton className="h-5 w-5/6 rounded-full" />
                                    <Skeleton className="h-5 w-4/6 rounded-full" />
                                    
                                </div>
                            </CardBody>
                        </Card>
                    ) : book ? (
                        <Card className="w-full shadow-xl bg-custom-striped-light dark:bg-custom-striped">
                            <CardBody className="md:p-6">
                                <div className="hidden md:flex justify-between items-start xl:items-center gap-4 mb-6">
                                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 break-words flex-1">
                                        {startCase(book.title)}
                                    </h2>
                                    {book?.buyMeACoffeeLink && (
                                        <div className="shrink-0 animate__animated animate__fadeIn">
                                            <a 
                                                href={book.buyMeACoffeeLink} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="btn btn-outline btn-warning glass-shimmer-effect flex items-center justify-center gap-2 whitespace-nowrap px-6"
                                            >
                                                <GrDownload className="text-lg" /> 
                                                <span>Buy Complete Ebook</span>
                                            </a>
                                        </div>
                                    )}
                                </div>

                                {/* Tabs */}
                                <div className="flex gap-2 mb-6 rounded-lg bg-[#e6e6e6] dark:bg-[#1a1b23]">
                                    <Button
                                        className={`w-1/2 ${activeTab === 'summary' ? 'bg-cyan-500 text-black' : ''}`}
                                        variant={activeTab === 'summary' ? 'solid' : 'light'}
																				size="sm"
                                        onClick={() => setActiveTab('summary')}
                                    >
                                        Summary
                                    </Button>
                                    <Button
                                        className={`w-1/2 ${activeTab === 'chapters' ? 'bg-cyan-500 text-black' : ''}`}
                                        variant={activeTab === 'chapters' ? 'solid' : 'light'}
																				size="sm"
                                        onClick={() => setActiveTab('chapters')}
                                    >
                                        Chapters
                                    </Button>
                                </div>

                                {/* Summary Tab */}
                                {activeTab === 'summary' && (
                                    <div className="prose dark:prose-invert max-w-none">
                                        <span className="text-base text-gray-700 dark:text-gray-300 leading-relaxed mr-2 whitespace-pre-wrap">
                                            {showFullDescription
                                                ? book.description
                                                : truncate(book.description, { length: 600 })}
                                        </span>
                                        {book.description.length > 300 && !showFullDescription && (
                                          <span 
																						onClick={() => setShowFullDescription(true)}
																						className="text-blue-500 text-sm hover:underline cursor-pointer"
                                          >
																							Show More
                                          </span>
                                        )}
                                    </div>
                                )}

                                {/* Chapters Tab */}
                                {activeTab === 'chapters' && (
																	<>
																	{/* text-gray-900 dark:text-white text-xl font-semibold p-2 */}
																				{/* NEW: Sort Toggle inserted into Header */}
																					<div className="flex items-center gap-2">
																							<h3 className="text-gray-900 dark:text-white text-lg font-semibold p-2">
																									Chapters
																							</h3>
																							<button 
																									onClick={() => setIsSortDesc(!isSortDesc)}
																									className="btn btn-ghost btn-circle btn-sm text-gray-400 hover:text-white"
																									title={isSortDesc ? "Sort Oldest First" : "Sort Newest First"}
																							>
																									{isSortDesc ? <PiSortAscendingBold  className="text-lg" /> : <PiSortDescendingBold   className="text-lg" />}
																							</button>
																					</div>
                                    <div className="space-y-2">
                                        {sortedChapters.map((chapter) => {
																					// Define user-specific states
																					const isPurchased = auth?.user?.unlockedChapters?.includes(chapter._id);
																					const isAdmin = auth?.user?.role === 'admin';

																					// State 1: Show as "Locked" (Red Icon, Coin Cost)
																					// This is true ONLY if the chapter is locked, the user hasn't bought it, AND the user is not an admin.
																					const showAsLocked = chapter.isLocked && !isPurchased && !isAdmin;
																					
																					// State 2: Show as "Purchased" (Green Icon, "Read" Button)
																					// This is true ONLY if the chapter is locked, the user bought it, AND the user is not an admin.
																					const showAsPurchased = chapter.isLocked && isPurchased && !isAdmin;

																					// State 3: Show as "Free" (Blue Icon, "Read" Button)
																					// This is the default 'else' case, which covers:
																					// 1. Chapters that are actually free (!chapter.isLocked)
																					// 2. Any chapter being viewed by an admin (isAdmin)
								
																					return(
                                            <div
                                                key={chapter._id}
                                                className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors border border-gray-200 dark:border-gray-700"
                                            >
                                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
																											showAsLocked
																											? 'border-red-500 shadow-lg shadow-red-500/50' // Locked
																											: showAsPurchased
																											? 'border-green-500 shadow-lg shadow-green-500/50' // Unlocked (purchased)
																											: 'border-cyan-500 shadow-lg shadow-cyan-500/50' // Free
                                                    }`}>
																											{ showAsLocked ? (
																													<FaLock className="text-red-500 text-sm" />
																												) : showAsPurchased ? (
																													<FaLockOpen className="text-green-500 text-sm" />
																												) : (
																													<FaBookReader className="text-cyan-500 text-sm" />
																											)}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm md:text-base font-normal md:font-semibold text-gray-900 dark:text-white break-words">
                                                            {chapter.chapterNo}. {startCase(chapter.title)}
                                                        </p>
                                                        <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-1">
                                                            Released: {formatDate(chapter.createdAt).fullDate}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Button
                                                    as={Link}
                                                    to={`/book/${book.slug}/chapter/${chapter.chapterNo}`}
                                                    variant="ghost"
                                                    size="sm"
                                                    className="ml-4 border border-cyan-500 text-cyan-500 force-cyan text-sm font-medium"
                                                    startContent={showAsLocked && chapter.coinCost
																											? <GiTwoCoins />
																											: null}
																										>
                                                    {showAsLocked && chapter.coinCost ? chapter.coinCost : 'Read'}
                                                </Button>
                                            </div>
																				)
																					})}
                                    </div>
																		</>
                                )}
                            </CardBody>
                        </Card>
                    ) : null}
                </div>

								{/* Comments Section */}
								{activeTab === 'summary' && book && (
									<div className="">
											<BookComments 
												bookId={book._id} 
												isAuthenticated={isAuthenticated}
											/>
									</div>
								)}

							</div>
            </div>

					{/* Recommendations Section - Full Width */}
					<BookRecommendations />

					{/* --- STICKY BUTTON IMPLEMENTATION --- 
              1. 'sticky': Makes it stick.
              2. 'bottom-4': Sets the distance from the bottom of the viewport.
              3. 'z-20': Ensures it sits on top of content.
              4. 'mt-4': Adds space so it doesn't overlap the very last element immediately.
					*/}

						<div className="md:hidden sticky bottom-0 z-20 w-full pb-2">
							{showFloatingButton && (
								<div className="px-4 animate__animated animate__fadeInUp">
										<Button
											as={Link}
											to={getReadLink()}
											variant="solid"
											size="md"
											radius="md"
											startContent={lastReadChapter ? <FaPlay /> : <FaBookOpen />}
											className="w-full force-cyan-solid"
										>
											{lastReadChapter ? `Continue Reading Ch. ${lastReadChapter.number}` : "Start Reading"}
										</Button>
								</div>
							)}
						</div>
        </div>
    );
}

export default BookDetails;