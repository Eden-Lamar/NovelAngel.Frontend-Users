import { useState } from "react";
import { Link } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";
import { FaArrowRight, FaCheck, FaEnvelope, FaMapMarkerAlt, FaPhoneAlt, FaRegClock, FaRegCopy } from "react-icons/fa";

const SUPPORT_EMAIL = "Novelangel111@gmail.com";
const MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Support request")}`;
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("8A Muhammed Ameuru, Ikotun, Lagos")}`;

const cardClass =
  "rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#1a1b23] md:p-7";

const INFO_CARDS = [
  {
    key: "phone",
    label: "Phone",
    icon: <FaPhoneAlt />,
    href: "tel:+2349129216405",
    value: <>+234 912 921 6405</>,
    hint: "Tap to call",
  },
  {
    key: "address",
    label: "Business address",
    icon: <FaMapMarkerAlt />,
    href: MAPS_URL,
    external: true,
    value: (
      <>
        8A Muhammed Ameuru,
        <br />
        Ikotun, Lagos
      </>
    ),
    hint: "Open in Maps",
  },
];

const ContactUs = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the address is still visible and tappable
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 bg-[radial-gradient(60%_40%_at_50%_0%,rgba(228,136,62,0.07),transparent)] px-4 py-8 dark:bg-[#0f1419] md:px-8 md:py-12">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <header className="mb-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:border-gold/50 hover:text-gold dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
          >
            <IoArrowBack /> Back to home
          </Link>
          <h1 className="mt-6 font-erica text-4xl tracking-wide text-gold md:text-5xl">Get in touch</h1>
          <p className="mx-auto mt-3 max-w-xl text-gray-500 dark:text-gray-400">
            Have a question, a suggestion, or just want to say hello? We&rsquo;d love to hear from you.
          </p>
        </header>

        {/* Featured: email support */}
        <section className="relative overflow-hidden rounded-3xl border border-gold/30 bg-white p-6 shadow-sm dark:bg-[#1a1b23] md:p-9">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold text-xl text-black">
                <FaEnvelope />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Fastest way to reach us</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">For prompt attention to any issues</p>
              </div>
            </div>

            <p className="mt-6 text-sm font-medium text-gray-500 dark:text-gray-400">Email NovelAngel</p>
            <a
              href={MAILTO}
              className="mt-1 block text-[22px] font-bold text-gray-900 transition-colors [overflow-wrap:anywhere] hover:text-gold dark:text-white sm:text-3xl md:text-4xl"
            >
              {SUPPORT_EMAIL}
            </a>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-gray-600 dark:text-gray-300">
              Something wrong with your account, coins or a chapter? Email us and include the address you signed up
              with and a short description of the issue, so we can help you faster.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={MAILTO}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold text-black transition-colors hover:bg-gold/90"
              >
                Send an email <FaArrowRight className="text-xs" />
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-7 py-3 text-sm font-semibold text-gray-700 transition-colors hover:border-gold/60 hover:text-gold dark:border-white/15 dark:text-gray-200"
              >
                {copied ? <FaCheck className="text-green-500" /> : <FaRegCopy />}
                {copied ? "Copied" : "Copy address"}
              </button>
            </div>

            <p className="mt-6 flex items-center gap-2 border-t border-gray-100 pt-5 text-sm text-gray-500 dark:border-white/10 dark:text-gray-400">
              <FaRegClock className="shrink-0 text-gold" />
              We respond to all inquiries within 24 hours.
            </p>
          </div>
        </section>

        {/* Other ways to reach us */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {INFO_CARDS.map((item) => (
            <a
              key={item.key}
              href={item.href}
              {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`${cardClass} group block transition-colors hover:border-gold/40`}
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold/10 text-lg text-gold">
                {item.icon}
              </span>
              <p className="mt-4 text-sm font-medium text-gray-500 dark:text-gray-400">{item.label}</p>
              <p className="mt-1 text-lg font-semibold leading-snug text-gray-900 dark:text-gray-100">{item.value}</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-gold opacity-80 transition-opacity group-hover:opacity-100">
                {item.hint}
              </p>
            </a>
          ))}
        </div>

        {/* Footer links */}
        <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          Looking for the fine print? Read our{" "}
          <Link to="/terms" className="font-medium text-gold hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="font-medium text-gold hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
};

export default ContactUs;