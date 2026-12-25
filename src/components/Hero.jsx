import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@heroui/button";
import { Skeleton } from "@heroui/skeleton";
import { FaArrowRight } from "react-icons/fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Autoplay } from "swiper/modules";
import { capitalize } from "lodash";

import "swiper/css";
import "swiper/css/effect-coverflow";

function Hero({ books = [], loading }) {
  const [active, setActive] = useState(0);
  const slides = books.slice(0, 10);
  const current = slides[active];

  return (
    <section className="relative isolate overflow-hidden">
      {/* Ambient backdrop: the blurred cover of the book currently on show */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {slides.map((book, i) => (
          <img
            key={book._id}
            src={book.bookImage}
            alt=""
            className={`absolute inset-0 h-full w-full scale-125 object-cover blur-3xl saturate-150 transition-opacity duration-1000 ${
              i === active ? "opacity-40 dark:opacity-50" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:px-10 md:py-20 lg:grid-cols-2 lg:gap-6">
        {/* Text */}
        <div className="text-center lg:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">Novel Angel</p>

          <h1 className="mt-4 font-erica font-normal text-5xl leading-[1.05] tracking-wide md:text-6xl xl:text-7xl">
            Where stories
            <span className="block bg-gradient-to-r from-gold via-amber-400 to-cyan-500 bg-clip-text text-transparent">
              find their wings
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base text-default-600 md:text-lg lg:mx-0">
            Unforgettable Asian epics and passionate romances, translated into English. Sign up to get picks made just for you.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Button as={Link} to="/novels" radius="full" size="lg" endContent={<FaArrowRight />} className="bg-gold px-8 font-bold text-black">
              Explore the library
            </Button>
            <Button as={Link} to="/genres" radius="full" size="lg" variant="bordered" className="px-8 font-bold">
              Browse genres
            </Button>
          </div>
        </div>

        {/* Carousel */}
        <div className="min-w-0">
          {loading ? (
            <Skeleton className="mx-auto aspect-[3/4] w-56 rounded-2xl" />
          ) : slides.length > 0 ? (
            <>
              <Swiper
                effect="coverflow"
                grabCursor
                centeredSlides
                slidesPerView="auto"
                loop={slides.length > 4}
                autoplay={{ delay: 3500, disableOnInteraction: false }}
                coverflowEffect={{ rotate: 35, stretch: 0, depth: 150, modifier: 1, slideShadows: false }}
                modules={[EffectCoverflow, Autoplay]}
                onSlideChange={(swiper) => setActive(swiper.realIndex)}
                className="py-6"
              >
                {slides.map((book) => (
                  <SwiperSlide key={book._id} className="!w-44 md:!w-56">
                    <Link to={`/book/${book.slug || book._id}`} draggable={false} className="block">
                      <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-content2 shadow-2xl ring-1 ring-white/10">
                        <img src={book.bookImage} alt={book.title} draggable={false} className="h-full w-full object-cover" />
                      </div>
                    </Link>
                  </SwiperSlide>
                ))}
              </Swiper>

              {/* Caption for the centred book */}
              {current && (
                <div className="mt-2 text-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-default-500">Editor's Pick</p>
                  <Link
                    to={`/book/${current.slug || current._id}`}
                    className="mt-1 inline-flex items-center gap-2 text-lg font-bold transition-colors hover:text-gold"
                  >
                    {capitalize(current.title)} <FaArrowRight className="text-sm" />
                  </Link>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default Hero;