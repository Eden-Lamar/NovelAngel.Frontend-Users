import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaDiscord, FaReddit } from "react-icons/fa";
import { FaSquareXTwitter } from "react-icons/fa6";
import { useAuth } from "../context/useAuth";

const SOCIALS = [
  { label: "X (Twitter)", href: "https://x.com", icon: <FaSquareXTwitter /> },
  { label: "Facebook", href: "https://facebook.com", icon: <FaFacebook /> },
  { label: "Instagram", href: "https://instagram.com", icon: <FaInstagram /> },
  { label: "Discord", href: "https://discord.com", icon: <FaDiscord /> },
  { label: "Reddit", href: "https://reddit.com", icon: <FaReddit /> },
];

// desktopOnly links are hidden on phones (the bottom nav already covers them)
const LINKS = [
  { label: "Novels", to: "/novels", desktopOnly: true },
  { label: "Genres", to: "/genres", desktopOnly: true },
  { label: "BL", to: "/novels?category=BL", desktopOnly: true },
  { label: "GL", to: "/novels?category=GL", desktopOnly: true },
  { label: "BG", to: "/novels?category=BG", desktopOnly: true },
  { label: "No CP", to: "/novels?category=No+CP", desktopOnly: true },
  { label: "Contact", to: "/contact-us" },
  { label: "Privacy", to: "/privacy" },
  { label: "Terms", to: "/terms" },
];

function Footer() {
  const { isAuthenticated } = useAuth();
  const currentYear = new Date().getFullYear();

  // "My Library" sits right after Genres for logged-in users
  const links = isAuthenticated
    ? [...LINKS.slice(0, 2), { label: "My Library", to: "/library", desktopOnly: true }, ...LINKS.slice(2)]
    : LINKS;

  return (
    <footer className="mt-10 bg-[#0f1419] text-gray-400">
      {/* Thin gold accent line */}
      <div aria-hidden="true" className="h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

      <div className="mx-auto max-w-7xl px-6 py-4 md:px-10">
        <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between md:gap-8">
          <Link to="/" aria-label="Novel Angel home" className="shrink-0">
            <img
              src="https://novel-angel.s3.sa-east-1.amazonaws.com/novelangelNewLogoCompressedNB.png"
              alt="Novel Angel"
              loading="lazy"
              className="h-20 w-auto md:h-24"
            />
          </Link>

          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`transition-colors hover:text-gold ${link.desktopOnly ? "hidden md:inline" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex shrink-0 gap-1">
            {SOCIALS.map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition-colors hover:bg-white/10 hover:text-gold"
              >
                {icon}
              </a>
            ))}
          </div>
        </div>

        <p className="mt-2 border-t border-white/10 pt-3 text-center text-xs text-gray-500">
          © {currentYear} Novel Angel. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;