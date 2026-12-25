import { Link } from "react-router-dom";
import { capitalize } from "lodash";
import { GoClock } from "react-icons/go";
import { SectionHeader, sectionClass } from "./BookShelf";

function RecentlyAdded({ books = [], loading }) {
  if (loading || books.length === 0) return null;

  return (
    <section className={sectionClass}>
      <SectionHeader title="Recently Added" emoji="📚" />

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {books.map((book) => (
          <Link
            key={book.bookId}
            to={`/book/${book.slug || book.bookId}`}
            className="group flex items-center gap-3 rounded-2xl border border-divider bg-content1 p-3 transition-colors hover:border-gold/40 hover:bg-content2"
          >
            <img
              src={book.bookImage}
              alt=""
              decoding="async"
              loading="lazy"
              className="h-16 w-12 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold group-hover:text-gold">{capitalize(book.title)}</h3>
              <p className="mt-0.5 truncate text-xs text-default-500">
                <span className="font-bold text-gold">Ch {book.latestChapter?.chapterNo}</span>
                {book.latestChapter?.title && ` · ${capitalize(book.latestChapter.title)}`}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-default-400">
                <GoClock /> {book.latestChapter?.updatedAt}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default RecentlyAdded;