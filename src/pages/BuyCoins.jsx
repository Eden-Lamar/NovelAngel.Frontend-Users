import { useState, useEffect } from "react";
import api from '../api/axiosInstance';
import { FaCoins, FaGift, FaCrown, FaStar} from "react-icons/fa";
import { SiBuymeacoffee } from "react-icons/si";
import { ImCreditCard } from "react-icons/im";
import { PiCoinsFill, PiShootingStarDuotone } from "react-icons/pi";
import { GiCutDiamond, GiTwoCoins } from "react-icons/gi";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import { useAuth } from "../context/useAuth";
import AlertMessage from "../components/AlertMessage";

const COIN_PLANS = [
		{ baseCoins: 100, bonus: 0, price: 1.00, popular: false, bmacLink: "https://buymeacoffee.com/novelangel/e/499691" },
    { baseCoins: 300, bonus: 0, price: 2.99, popular: false, bmacLink: "https://buymeacoffee.com/novelangel/e/499692" },
    { baseCoins: 500, bonus: 0, price: 4.99, popular: false, bmacLink: "https://buymeacoffee.com/novelangel/e/499697" },
    { baseCoins: 1000, bonus: 50, price: 9.99, popular: true, bmacLink: "https://buymeacoffee.com/novelangel/e/499703" },
    { baseCoins: 2000, bonus: 200, price: 19.99, popular: false, bmacLink: "https://buymeacoffee.com/novelangel/e/499712" },
    { baseCoins: 5000, bonus: 1750, price: 49.99, popular: false, bmacLink: "https://buymeacoffee.com/novelangel/e/499718" },
    { baseCoins: 10000, bonus: 4500, price: 99.99, popular: false, bmacLink: "https://buymeacoffee.com/novelangel/extras" }, // Fallback until created
];

function BuyCoins() {
    const { auth, isAuthenticated } = useAuth();
    const [isProfileLoading, setIsProfileLoading] = useState(false);
    const [purchaseLoading, setPurchaseLoading] = useState(null);
    const [error, setError] = useState(null);
    const [userCoinBalance, setUserCoinBalance] = useState(null);
		const [userEmail, setUserEmail] = useState("");

		// State for the payment selection modal
    const {isOpen, onOpen, onOpenChange} = useDisclosure();
    const [selectedPlan, setSelectedPlan] = useState(null);

    // Fetch user profile to get current coin balance
    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            if (!auth?.token) return;
            
            setIsProfileLoading(true);
            try {
                const profileResponse = await api.get('/user/profile');
                
                if (isMounted) {
                    setUserCoinBalance(profileResponse.data.data.coinBalance);
										setUserEmail(profileResponse.data.data.email);
                    setError(null);
                }
            } catch (err) {
                if (isMounted) {
                    const errorMessage = err.response?.data?.message || "Failed to fetch coin balance";
                    setError(errorMessage);
                    console.error("Error fetching data:", errorMessage);
                }
            } finally {
                if (isMounted) {
                    setIsProfileLoading(false);
                }
            }
        };
        fetchData();
        return () => {
            isMounted = false;
        };
    }, [auth?.token]);

		// Handle the initial click on a coin plan to open the payment method selection modal
		const handlePlanSelect = (plan) => {
        if (!auth?.token) {
            setError("Please login to purchase coins");
            return;
        }
        setSelectedPlan(plan);
        onOpen(); // Open the payment selection modal
    };

   // The original Flutterwave Purchase Logic
    const handleFlutterwavePurchase = async () => {
        if (!selectedPlan) return;
        
        setPurchaseLoading('flutterwave');
        setError(null);

        try {
            const response = await api.post(
                "/payments/buy-coins",
                { coins: selectedPlan.baseCoins }
            );

            if (response.data.link) {
                window.location.href = response.data.link;
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to initiate purchase");
            onOpenChange(false); // Close modal on error
        } finally {
            setPurchaseLoading(null);
        }
    };

    // Helper logic for BMAC redirection
    const handleBMACRedirect = () => {
        if (!selectedPlan) return;
        setPurchaseLoading('bmac');
        
        // This should be your main Buy Me a Coffee page URL (or the specific Extras URL)
        // e.g., "https://buymeacoffee.com/novelangel/extras"
        const bmacShopUrl = selectedPlan.bmacLink || `https://buymeacoffee.com/novelangel/extras`; 
        
        // Open BMAC in a new tab so they don't lose the app
        window.open(bmacShopUrl, '_blank');
        onOpenChange(false); // Close the modal
        setPurchaseLoading(null);
    };

    const getBadgeColor = (plan) => {
        if (plan.baseCoins >= 10000) return "secondary";
        if (plan.baseCoins >= 5000) return "warning";
        if (plan.baseCoins >= 1000) return "primary";
        return "success";
    };

    const getCardIcon = (plan) => {
        if (plan.baseCoins >= 10000) return <GiCutDiamond className="text-5xl text-purple-500" />;
        if (plan.baseCoins >= 5000) return <FaCrown className="text-5xl text-yellow-500" />;
        if (plan.baseCoins >= 1000) return <PiShootingStarDuotone className="text-5xl text-cyan-500" />;
        return <PiCoinsFill className="text-5xl text-gold" />;
    };

    return (
        <div className="container mx-auto px-2 md:px-10 py-8">
            {/* Error Alert */}
            {error && (
							<AlertMessage message={error} onClose={() => setError(null)} />
            )}

            {/* Header */}
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500 mb-3">
                    Buy Coins to Unlock Premium Chapters
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
                    Purchase Coins to access exclusive chapters and support your favorite stories
                </p>
								{/* Show coin balance only if user is logged in */}
								{ isAuthenticated && (
                <div className="mt-6">
                    {isProfileLoading ? (
                        null
                    ) : (
                        <div className="flex flex-wrap items-center justify-center gap-4">
													<div className="flex items-center gap-2">
														<span className="text-gray-700 dark:text-gray-300 font-medium">Purchased Coins:</span>
														<GiTwoCoins className="text-gold" />
														<span className="font-bold text-gray-900 dark:text-gray-200">
															{(auth?.user?.coinBalance ?? userCoinBalance ?? 0).toLocaleString()}
														</span>
													</div>
													<span className="text-gray-500">|</span>
													<div className="flex items-center gap-2">
														<span className="text-gray-700 dark:text-gray-300 font-medium">Bonus Coins:</span>
														<span className="font-bold text-cyan-500">
															{(auth?.user?.bonusCoinBalance ?? 0).toLocaleString()}
														</span>
													</div>
												</div>
                    )}
									</div>
								)}
            </div>

            {/* Coin Packages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {COIN_PLANS.map((plan) => {
                    const totalCoins = plan.baseCoins + plan.bonus;
                    const hasBonus = plan.bonus > 0;

                    return (
                        <Card
                            key={plan.baseCoins}
                            className={`relative border border-amber-500/50 hover:bottom-1 transition-transform duration-300`}
                        >
                            <CardBody className="p-6">
                                {/* Popular Badge */}
                                {plan.popular && (
                                    <Chip
                                        startContent={<FaStar />}
                                        className="absolute top-3 right-3 animate__animated  animate__pulse animate__infinite animate_slower"
                                        size="sm"
																				color="warning"
																				variant="shadow"
                                    >
                                        POPULAR
                                    </Chip>
                                )}

                                {/* Icon */}
                                <div className="flex justify-center mb-4">
                                    {getCardIcon(plan)}
                                </div>

                                {/* Base Coins */}
                                <div className="text-center mb-4">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <FaCoins className="text-gold text-xl" />
                                        <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                                            {plan.baseCoins.toLocaleString()}
                                        </h3>
                                    </div>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">Base Coins</p>
                                </div>

                                {/* Bonus Badge */}
                                {hasBonus && (
                                    <div className="flex justify-center mb-4">
                                        <Chip
                                            startContent={<FaGift />}
                                            color={getBadgeColor(plan)}
                                            variant="flat"
                                            size="lg"
                                            className="font-semibold"
                                        >
                                            +{plan.bonus.toLocaleString()} BONUS
                                        </Chip>
                                    </div>
                                )}

                                {/* Total Coins */}
                                {hasBonus && (
                                    <div className="text-center mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Total You Get:</p>
                                        <p className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500">
                                            {totalCoins.toLocaleString()} Coins
                                        </p>
                                    </div>
                                )}

                                {/* Divider */}
                                <di className="divider"/>

                                {/* Price */}
                                <div className="text-center mb-4">
                                    <p className="text-3xl font-bold text-gold">
                                        ${plan.price.toFixed(2)}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">USD</p>
                                </div>

                                {/* Main Selection Button */}
                                <Button
                                    onClick={() => handlePlanSelect(plan)}
                                    className={`w-full`}
                                    color={plan.popular ? "warning" : "primary"}
                                    variant={plan.popular ? "solid" : "ghost"}
                                    size="lg"
                                >
                                    Select Plan
                                </Button>
                            </CardBody>
                        </Card>
                    );
                })}
            </div>

						{/* Payment Selection Modal */}
            <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center">
                <ModalContent>
                {(onClose) => (
                    <>
                    <ModalHeader className="flex flex-col gap-1">Select Payment Method</ModalHeader>
                    <ModalBody>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            How would you like to pay for the <strong className="text-gold">{selectedPlan?.baseCoins} Coin</strong> package <b>(${selectedPlan?.price})</b>?
                        </p>
                        
                        <div className="space-y-4">
                            {/* Primary Payment: Flutterwave */}
                            <Button 
                                color="warning" 
                                variant="ghost" 
                                className="w-full justify-start h-auto py-3 px-4 border-2"
                                onClick={handleBMACRedirect}
                                isLoading={purchaseLoading === 'bmac'}
                                isDisabled={purchaseLoading === 'flutterwave'}
                            >
                                <div className="flex items-center gap-2">
                                    <div className="flex text-xl">
																				<SiBuymeacoffee />
                                        
                                    </div>
                                    <div className="flex flex-col items-start ml-2 text-left">
                                        <span className="font-bold text-md ">Buy Me a Coffee</span>
                                        <span className="text-xs ">Card/PayPal via Buy Me a Coffee (Instant processing)</span>
                                    </div>
                                </div>
                            </Button>

                            <div className="relative flex py-2 items-center">
                                <div className="flex-grow border-t border-gray-300 dark:border-gray-700"></div>
                                <span className="flex-shrink-0 mx-4 text-gray-400 text-xs">OR</span>
                                <div className="flex-grow border-t border-gray-300 dark:border-gray-700"></div>
                            </div>

                            {/* Fallback Payment: Flutterwave */}
                            <Button 
                                color="primary" 
                                variant="ghost" 
                                className="w-full justify-start h-auto py-3 px-4"
                                onClick={handleFlutterwavePurchase}
                                isLoading={purchaseLoading === 'flutterwave'}
                                isDisabled={purchaseLoading === 'bmac'}
                            >
														<div className="flex items-center gap-2">
															<div className="flex text-xl">
																	<ImCreditCard />
															</div>
                                        
                                <div className="flex flex-col items-start ml-2 text-left">
                                    <span className="font-bold text-md">Cards</span>
                                    <span className="text-xs opacity-70">Pay securely with Card</span>
                                </div>
														</div>
                            </Button>

														{/* Change this text in your ModalBody */}
														<div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-md mt-4 border border-amber-200 dark:border-amber-700">
																<p className="text-xs text-amber-800 dark:text-amber-400 font-semibold mb-1">
																		⚠️ IMPORTANT WARNING
																</p>
																<p className="text-xs text-amber-700 dark:text-amber-500">
																		Buy Me a Coffee may auto-fill a different email if you are logged in, so best to log out of your Buy Me a Coffee account before purchasing. 
																		Please look for the <strong>"Enter the EXACT email address linked to your Novel Angel account"</strong> question during or right after checkout. You MUST enter <strong>{userEmail}</strong> there to receive your coins!
																</p>
														</div>
                            
                            <p className="text-xs text-center text-gray-400 mt-2">
                                💡 If your international payment fails on Flutterwave, try Buy Me a Coffee
                            </p>
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <Button color="danger" variant="light" onPress={onClose} isDisabled={purchaseLoading !== null}>
                        Cancel
                        </Button>
                    </ModalFooter>
                    </>
                )}
                </ModalContent>
            </Modal>

            {/* How It Works Section */}
            <Card className="mb-6 border-2 border-cyan-500/50">
                <CardBody className="p-8">
                    <h2 className="text-2xl font-bold text-gold mb-6">How It Works</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="text-5xl mb-3">1️⃣</div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Choose a Package
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">
                                Select the coin package that best suits your reading needs
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="text-5xl mb-3">2️⃣</div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Complete Payment
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">
                                Securely pay via card, bank transfer, or USSD
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="text-5xl mb-3">3️⃣</div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Start Reading
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">
                                Coins are credited within 3 minutes and you can unlock chapters
                            </p>
                        </div>
                    </div>
                </CardBody>
            </Card>

            {/* Benefits Section */}
            <Card className="border-2 border-gray-200 dark:border-gray-700">
                <CardBody className="p-8">
                    <h2 className="text-2xl font-bold text-gold mb-6">Why Buy Coins?</h2>
                    <ul className="space-y-4">
                        <li className="flex items-start gap-3">
                            <PiCoinsFill className="text-gold text-2xl mt-1 flex-shrink-0" />
                            <div className="text-gray-700 dark:text-gray-300">
                                <strong className="text-gray-900 dark:text-white">Unlock Premium Content:</strong> Access locked chapters instantly
                            </div>
                        </li>
                        <li className="flex items-start gap-3">
                            <FaGift className="text-cyan-500 text-2xl mt-1 flex-shrink-0" />
                            <div className="text-gray-700 dark:text-gray-300">
                                <strong className="text-gray-900 dark:text-white">Bonus Coins:</strong> Get extra coins with larger packages
                            </div>
                        </li>
                        <li className="flex items-start gap-3">
                            <FaStar className="text-yellow-500 text-2xl mt-1 flex-shrink-0" />
                            <div className="text-gray-700 dark:text-gray-300">
                                <strong className="text-gray-900 dark:text-white">Support Translators:</strong> Help translators continue bringing great stories
                            </div>
                        </li>
                        <li className="flex items-start gap-3">
                            <FaCrown className="text-orange-500 text-2xl mt-1 flex-shrink-0" />
                            <div className="text-gray-700 dark:text-gray-300">
                                <strong className="text-gray-900 dark:text-white">No Expiration:</strong> Your coins never expire, use them anytime
                            </div>
                        </li>
                    </ul>
                </CardBody>
            </Card>
        </div>
    );
}

export default BuyCoins;