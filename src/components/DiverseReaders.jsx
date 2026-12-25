import { sectionClass } from "./BookShelf";

const SEEDS = ["Jade", "Brian", "Avery", "Ryker"];

function DiverseReaders() {
  return (
    <section className={`${sectionClass} hidden md:block`}>
      <div className="relative overflow-hidden rounded-3xl bg-content2 px-6 py-12 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-gold/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative mb-6 flex justify-center -space-x-4">
          {SEEDS.map((seed) => (
            <img
              key={seed}
              src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${seed}`}
              alt=""
              loading="lazy"
              className="h-20 w-20 rounded-full border-4 border-background bg-content1 object-cover"
            />
          ))}
        </div>

        <h2 className="relative mx-auto max-w-2xl font-erica capitalize font-normal text-3xl tracking-wide md:text-4xl">
          Stories that connect readers across the world
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl capitalize text-default-500">
          Dive into novels from China, Japan and Korea, translated into English. Stories that have captivated millions worldwide.
        </p>
      </div>
    </section>
  );
}

export default DiverseReaders;