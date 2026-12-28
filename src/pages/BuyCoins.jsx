import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { FaCheck } from "react-icons/fa";
import { SiBuymeacoffee } from "react-icons/si";
import { ImCreditCard } from "react-icons/im";
import { PiSparkleFill } from "react-icons/pi";
import { Button } from "@heroui/button";
import { Modal, ModalContent, ModalHeader, ModalBody, useDisclosure } from "@heroui/modal";
import { useAuth } from "../context/useAuth";
import AlertMessage from "../components/AlertMessage";

const BMAC = "https://buymeacoffee.com/novelangel";

const COIN_PLANS = [
  { baseCoins: 100, bonus: 0, price: 1.0, bmacLink: `${BMAC}/e/499691` },
  { baseCoins: 300, bonus: 0, price: 2.99, bmacLink: `${BMAC}/e/499692` },
  { baseCoins: 500, bonus: 0, price: 4.99, bmacLink: `${BMAC}/e/499697` },
  { baseCoins: 1000, bonus: 50, price: 9.99, popular: true, bmacLink: `${BMAC}/e/499703` },
  { baseCoins: 2000, bonus: 200, price: 19.99, bmacLink: `${BMAC}/e/499712` },
  { baseCoins: 5000, bonus: 1750, price: 49.99, bmacLink: `${BMAC}/e/499718` },
  { baseCoins: 10000, bonus: 4500, price: 99.99, bmacLink: `${BMAC}/extras` }, // Fallback until created
];

function BuyCoins() {
  const { auth, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  useEffect(() => {
    let isMounted = true;
    if (!auth?.token) return;
    api
      .get("/user/profile")
      .then((res) => isMounted && setProfile(res.data.data))
      .catch((err) => isMounted && setError(err.response?.data?.message || "Failed to fetch coin balance"));
    return () => {
      isMounted = false;
    };
  }, [auth?.token]);

  const email = profile?.email || auth?.user?.email;
  const balance = auth?.user?.coinBalance ?? profile?.coinBalance ?? 0;
  const bonusBalance = auth?.user?.bonusCoinBalance ?? 0;

  const selectPlan = (plan) => {
    if (!auth?.token) {
      setError("Please login to purchase coins");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setSelectedPlan(plan);
    onOpen();
  };

  const payWithCard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post("/payments/buy-coins", { coins: selectedPlan.baseCoins });
      if (res.data.link) window.location.href = res.data.link;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to initiate purchase");
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  const payWithBMAC = () => {
    window.open(selectedPlan.bmacLink, "_blank", "noopener,noreferrer");
    onOpenChange(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 md:py-16">
      {error && <AlertMessage message={error} onClose={() => setError(null)} />}

      <header className="max-w-2xl mx-auto text-center mb-12">
        <h1 className="font-erica font-normal text-4xl md:text-5xl tracking-wide">
          Keep reading past the cliffhanger
        </h1>
        <p className="mt-4 text-default-500 text-lg">
          Coins unlock premium chapters and support your favorite stories.
        </p>
        {isAuthenticated && (
          <p className="mt-6 inline-flex flex-wrap justify-center gap-x-4 rounded-full bg-content2 px-5 py-2 text-sm">
            <span>Your balance: <b>{balance.toLocaleString()} coins</b></span>
            <span className="flex items-center gap-1 text-cyan-500 font-semibold">
              <PiSparkleFill aria-hidden="true" className="text-sm" /> 
              {bonusBalance.toLocaleString()} bonus
              </span>
          </p>
        )}
      </header>

      <div className="flex flex-wrap justify-center gap-4">
        {COIN_PLANS.map((plan) => {
          const total = plan.baseCoins + plan.bonus;
          const perks = [
            `${plan.baseCoins.toLocaleString()} coins that never expire`,
            plan.bonus > 0 && `${plan.bonus.toLocaleString()} extra bonus coins`,
            `$${((plan.price / total) * 100).toFixed(2)} per 100 coins`,
          ].filter(Boolean);

          return (
            <section
              key={plan.baseCoins}
              className={`flex w-full flex-col rounded-2xl bg-content1 p-6 shadow-sm border sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)] ${
                plan.popular ? "border-gold border-2" : "border-divider"
              }`}
            >
              <p className="h-5 text-xs font-bold text-gold">{plan.popular && "Most popular"}</p>
              <h2 className="mt-1 text-3xl font-extrabold text-gold">{total.toLocaleString()}</h2>
              <p className="text-sm text-default-500">coins</p>
              <p className="mt-3 text-2xl font-bold">${plan.price.toFixed(2)}</p>

              <ul className="my-5 space-y-2 border-t border-divider pt-5 text-sm">
                {perks.map((perk) => (
                  <li key={perk} className="flex gap-2">
                    <FaCheck className="mt-1 shrink-0 text-xs text-cyan-500" />
                    {perk}
                  </li>
                ))}
              </ul>

              <Button
                onPress={() => selectPlan(plan)}
                radius="full"
                size="lg"
                className={`mt-auto w-full font-bold ${plan.popular ? "bg-gold text-black" : "bg-foreground text-background"}`}
              >
                Get {total.toLocaleString()} coins
              </Button>
            </section>
          );
        })}
      </div>

      {/* <p className="mt-10 text-center text-sm text-default-500">
        Pay by card, bank transfer or USSD. Coins are usually credited within 3 minutes.
      </p> */}

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center" scrollBehavior="inside">
        <ModalContent>
          <ModalHeader>
            {selectedPlan && `${(selectedPlan.baseCoins + selectedPlan.bonus).toLocaleString()} coins for $${selectedPlan.price.toFixed(2)}`}
          </ModalHeader>
          <ModalBody className="pb-6 gap-3">
            <Button radius="full" size="lg" className="bg-gold text-black font-bold" startContent={<SiBuymeacoffee />} isDisabled={loading} onPress={payWithBMAC}>
              Buy Me a Coffee (card or PayPal)
            </Button>
            <Button radius="full" size="lg" variant="bordered" className="font-bold" startContent={!loading && <ImCreditCard />} isLoading={loading} onPress={payWithCard}>
              Pay by card
            </Button>
            <div className="rounded-xl bg-amber-500/10 p-4 text-sm">
              <p className="font-bold text-amber-600 dark:text-amber-400">Using Buy Me a Coffee?</p>
              <p className="mt-1">
                You will be directed to our coin store. Add the coin package to the cart. Fill in your contact information (<b className="break-all">{email}</b>) exactly, or your coins won’t arrive. It may auto-fill a different one, so log out of Buy Me a Coffee first.
              </p>
            </div>
            <p className="text-center text-xs text-default-500">
              If an international card payment fails, try Buy Me a Coffee.
            </p>
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}

export default BuyCoins;