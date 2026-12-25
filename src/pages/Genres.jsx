import { Link } from "react-router-dom";
import { Button } from "@heroui/button";
import { GiBookshelf } from "react-icons/gi";
import { FaArrowRight } from "react-icons/fa";

const categories = [
  { name: "BL", fullName: "Boys Love", gradient: "from-blue-900 via-purple-900 to-gray-900", description: "Romantic stories between male characters" },
  { name: "GL", fullName: "Girls Love", gradient: "from-pink-900 via-rose-900 to-gray-900", description: "Romantic stories between female characters" },
  { name: "BG", fullName: "Boy Girl", gradient: "from-blue-900 via-indigo-900 to-gray-900", description: "Traditional romance between opposite genders" },
  { name: "No CP", fullName: "No Couple", gradient: "from-gray-900 via-teal-900 to-gray-900", description: "Stories without romantic pairings" },
];

const genres = [
  { name: "Action", icon: "⚔️", gradient: "from-gray-900 via-orange-900 to-gray-900", description: "High-octane thrills and epic battles" },
  { name: "Adventure", icon: "🗺️", gradient: "from-gray-900 via-teal-900 to-gray-900", description: "Exciting journeys to unknown lands" },
  { name: "Comedy", icon: "😂", gradient: "from-gray-900 via-amber-500 to-gray-900", description: "Light-hearted tales to make you smile" },
  { name: "Drama", icon: "🎭", gradient: "from-gray-900 via-purple-900 to-gray-900", description: "Emotional depth and complex narratives" },
  { name: "Romance", icon: "💕", gradient: "from-gray-900 via-rose-900 to-gray-900", description: "Love stories that warm the heart" },
  { name: "Sci-fi", icon: "🚀", gradient: "from-gray-900 via-blue-900 to-gray-900", description: "Futuristic worlds and technology" },
  { name: "Horror", icon: "🧟", gradient: "from-gray-900 via-orange-900 to-gray-900", description: "Spine-chilling tales of terror" },
  { name: "Thriller", icon: "🔪", gradient: "from-gray-800 via-gray-700 to-gray-900", description: "Suspenseful edge-of-your-seat stories" },
  { name: "Revenge", icon: "🗡️", gradient: "from-gray-900 via-rose-800 to-gray-900", description: "Tales of justice, vengeance and redemption" },
  { name: "Fantasy", icon: "🐉", gradient: "from-gray-900 via-green-900 to-gray-900", description: "Magical worlds filled with wonder" },
  { name: "Female Protagonist", icon: "👸", gradient: "from-gray-900 via-pink-900 to-gray-900", description: "Stories led by strong female leads" },
  { name: "Male Protagonist", icon: "🤴", gradient: "from-gray-900 via-sky-600 to-gray-900", description: "Stories led by compelling male leads" },
  { name: "Historical", icon: "🏛️", gradient: "from-gray-900 via-yellow-900 to-gray-900", description: "Tales from ages past" },
  { name: "Mystery", icon: "🔍", gradient: "from-gray-900 via-purple-900 to-gray-900", description: "Puzzles waiting to be solved" },
  { name: "Supernatural", icon: "🧛", gradient: "from-gray-900 via-amber-900 to-gray-900", description: "Beyond the realm of the natural" },
  { name: "Mature", icon: "🔞", gradient: "from-gray-900 via-emerald-600 to-gray-900", description: "Intense stories with mature themes" },
];

const tile =
  "group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white ring-1 ring-white/10 shadow-md transition-all duration-300 card-shine motion-safe:hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";

function Genres() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <header className="mb-10">
        <h1 className="font-erica font-normal text-4xl tracking-wide md:text-5xl">Explore genres</h1>
        <p className="mt-2 text-default-500">Pick a mood and dive into stories that match your taste.</p>
      </header>

      <section className="mb-14">
        <h2 className="mb-4 font-erica font-normal text-3xl tracking-wide">Categories</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.name} to={`/novels?category=${encodeURIComponent(c.name)}`} className={`${tile} h-44 ${c.gradient}`}>
              {/* Oversized watermark */}
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-6 -right-2 font-erica text-8xl opacity-15 transition-opacity duration-300 group-hover:opacity-30">
                {c.name}
              </span>
              <span className="relative text-xs font-semibold uppercase tracking-widest text-white/70">Category</span>
              <div className="relative">
                <h3 className="text-2xl font-bold">{c.fullName}</h3>
                <p className="mt-1 text-sm text-white/80">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-erica font-normal text-3xl tracking-wide">Genres &amp; tags</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {genres.map((g) => (
            <Link key={g.name} to={`/novels?tags=${encodeURIComponent(g.name)}`} className={`${tile} h-40 ${g.gradient}`}>
              <div className="relative flex items-start justify-between">
                <span className="text-4xl drop-shadow">{g.icon}</span>
                <FaArrowRight className="mt-1 -translate-x-2 text-sm opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </div>
              <div className="relative">
                <h3 className="text-lg font-bold leading-tight md:text-xl">{g.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-white/75">{g.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-3xl bg-content2 px-6 py-10 text-center">
        <h2 className="font-erica font-normal text-3xl tracking-wide">Can’t decide?</h2>
        <p className="mx-auto mt-2 max-w-md text-default-500">Browse the full library and filter as you go.</p>
        <Button as={Link} to="/novels" radius="full" size="lg" startContent={<GiBookshelf />} className="mt-5 bg-gold px-8 font-bold text-black">
          Browse all novels
        </Button>
      </section>
    </div>
  );
}

export default Genres;