import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";

const LINK = "font-medium text-cyan-600 underline-offset-2 hover:underline dark:text-cyan-400";

// The policy text lives here. The page renders both the contents list and the sections from it.
const SECTIONS = [
  {
    id: "introduction-and-data-collection",
    title: "Introduction & Data Collection",
    body: (
      <>
        <p>
          The following webpage outlines NovelAngel’s collection and use of personal information from its users.
          NovelAngel.com values the privacy of our members and users, we will never share any personal information of
          anybody who logs on to NovelAngel with anyone. This includes your e-mail address, name, and location.
        </p>
        <p>
          Upon logging on to NovelAngel such things as your IP address and hostname are logged for statistical and
          security reasons.
        </p>
      </>
    ),
  },
  {
    id: "childrens-privacy",
    title: "Children’s Privacy",
    body: (
      <>
        <p>
          NovelAngel does not knowingly collect personal data from children under the age of 13. We make reasonable
          efforts to prevent someone who is underage from joining as a member of NovelAngel, and will not collect
          information from them. If NovelAngel learns that a child under the age of 13 has become a member, we will
          close that child’s account and delete any information collected about the child.
        </p>
        <p>
          Notwithstanding the foregoing, NovelAngel may choose to retain some personal information such as the child’s
          e-mail address as a means to prevent the child from re-registering at our website. The Children’s Online
          Privacy Protection Act (COPPA) went into effect in April 2000, and as a result websites all over the world
          wide web had to change their standards to not collect any information from a child.
        </p>
      </>
    ),
  },
  {
    id: "disclosing-information",
    title: "Disclosing Information",
    body: (
      <p>
        NovelAngel may store and disclose personal information allowed or required by applicable law or when deemed
        advisable by us. This means that we may make disclosures that are necessary to conform to legal and regulatory
        requirements or processes and to protect the rights, safety, and property of NovelAngel, users of the
        NovelAngel website, and the public.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <>
        <p>
          At NovelAngel we make reasonable efforts to protect personal information such as passwords and use technology
          such as encryption, access control procedures, firewalls, and physical security. We urge you to use a unique
          password with both letters and numbers to protect your account on NovelAngel and its affiliated websites.
        </p>
        <p>
          If others, including family, friends or other household members access and use your account through your
          login credentials, you are responsible for the actions of that individual. Only in extreme cases will your
          account be fully terminated.
        </p>
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Third Parties",
    body: (
      <>
        <p>
          Third Party websites may collect information from users of NovelAngel, this information will include your IP
          address, hostname, and information about your system to help us serve you better. These are purely used for
          statistical reasons, and will not be used in any way other than that. Some programs that may collect this
          information include: Google, Jetpack, WordPress.
        </p>
        <p>
          We use Local Storage to securely store your session token and interface preferences. We may also use
          essential cookies provided by our hosting partners for security and performance.
        </p>
      </>
    ),
  },
  {
    id: "website-policy-changes",
    title: "Website Policy Changes",
    body: (
      <p>
        NovelAngel reserves the right to change this and any other policy located on our website at any time without
        notifying our users.
      </p>
    ),
  },
];

const Privacy = () => {
  const [active, setActive] = useState(SECTIONS[0].id);
  const mobileToc = useRef(null);

  // Highlight the section being read in the contents list
  useEffect(() => {
    const update = () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = SECTIONS[0].id;
      if (atBottom) {
        current = SECTIONS[SECTIONS.length - 1].id;
      } else {
        SECTIONS.forEach((section) => {
          const el = document.getElementById(section.id);
          if (el && el.getBoundingClientRect().top <= 140) current = section.id;
        });
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const goTo = (e, id) => {
    e.preventDefault();
    if (mobileToc.current) mobileToc.current.open = false;
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderToc = () => (
    <ol className="space-y-0.5">
      {SECTIONS.map((section, index) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            onClick={(e) => goTo(e, section.id)}
            aria-current={active === section.id ? "true" : undefined}
            className={`flex items-baseline gap-2.5 rounded-xl px-3 py-1.5 text-sm transition-colors ${
              active === section.id
                ? "bg-gold/10 font-semibold text-gold"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-100"
            }`}
          >
            <span className="w-5 shrink-0 text-right text-xs tabular-nums opacity-60">{index + 1}</span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="min-h-screen bg-gray-50 bg-[radial-gradient(60%_40%_at_50%_0%,rgba(228,136,62,0.07),transparent)] px-4 py-8 dark:bg-[#0f1419] md:px-8 md:py-12">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:border-gold/50 hover:text-gold dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
          >
            <IoArrowBack /> Back to home
          </Link>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-gold">Legal</p>
          <h1 className="mt-2 font-erica text-4xl tracking-wide text-gold md:text-5xl">Privacy Policy</h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400">Your privacy matters to us.</p>
        </header>

        <div className="items-start gap-10 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
          {/* Contents: sticky on desktop */}
          <aside className="hidden lg:sticky lg:top-24 lg:block">
            <nav
              aria-label="Privacy policy contents"
              className="rounded-3xl border border-gray-200 bg-white p-3 dark:border-white/10 dark:bg-[#1a1b23]"
            >
              <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-gray-400">On this page</p>
              {renderToc()}
            </nav>
          </aside>

          {/* Contents: collapsible on phones */}
          <details
            ref={mobileToc}
            className="mb-6 rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#1a1b23] lg:hidden"
          >
            <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-200">
              On this page
            </summary>
            <nav aria-label="Privacy policy contents" className="border-t border-gray-100 p-2 dark:border-white/10">
              {renderToc()}
            </nav>
          </details>

          {/* Content */}
          <div className="min-w-0 space-y-5">
            <article className="divide-y divide-gray-100 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:divide-white/10 dark:border-white/10 dark:bg-[#1a1b23] md:p-10">
              {SECTIONS.map((section, index) => (
                <section key={section.id} id={section.id} className="scroll-mt-24 py-8 first:pt-0 last:pb-0">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/10 text-sm font-bold text-gold">
                      {index + 1}
                    </span>
                    <h2 className="font-vibes-secondary text-xl font-bold text-gray-900 dark:text-gray-100 md:text-2xl">
                      {section.title}
                    </h2>
                  </div>
                  <div className="space-y-4 text-[15px] leading-relaxed text-gray-600 dark:text-gray-300 md:text-base">
                    {section.body}
                  </div>
                </section>
              ))}
            </article>

            <div className="rounded-3xl bg-white p-6 text-center dark:bg-[#1a1b23]">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Questions? Contact us at{" "}
                <a href="mailto:Novelangel111@gmail.com" className={LINK}>
                  Novelangel111@gmail.com
                </a>{" "}
                or visit our{" "}
                <Link to="/contact-us" className={LINK}>
                  Contact page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;