"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

type CocoImage = {
  name: string;
  url: string;
};

type CocoBirthdayExperienceProps = {
  images: CocoImage[];
};

const birthdayMessages = [
  "Coco, may your treats be endless and your naps uninterrupted.",
  "Royal decree: unlimited cuddles for Queen Coco today.",
  "Every sunbeam belongs to Coco on her magical birthday.",
  "You are pawsitively the most elegant fluff in the kingdom.",
  "Happy Birthday, Coco. Your purr is pure luxury.",
  "Another year of whiskers, wonder, and tiny toe beans.",
];

const royalStats = [
  { label: "Naps Per Day", value: "∞" },
  { label: "Meows", value: "Adorable" },
  { label: "Zoomies", value: "Midnight Only" },
  { label: "Treat Demand", value: "Legendary" },
  { label: "Sunbeam Ownership", value: "100%" },
  { label: "Royal Floof", value: "Supreme" },
];

const INITIAL_COUNTDOWN = 5;

const cocoToastMessages = [
  "Coco says: meow meow, where are my birthday treats?",
  "Coco says: this gala is acceptable... add more cuddles.",
  "Coco says: I claim this entire castle and all cushions.",
  "Coco says: pause everything, admire my whiskers now.",
  "Coco says: purr mode activated. Keep the party sparkling.",
  "Coco says: tiny zoomies incoming in 3... 2... 1...",
];

function useBirthdayMelody() {
  useEffect(() => {
    let context: AudioContext | null = null;
    let started = false;

    const play = () => {
      if (started) {
        return;
      }

      started = true;
      context = new window.AudioContext();
      const now = context.currentTime;

      const notes = [
        392.0, 392.0, 440.0, 392.0, 523.25, 493.88, 392.0, 392.0, 440.0,
        392.0, 587.33, 523.25, 392.0, 392.0, 783.99, 659.25, 523.25, 493.88,
        440.0, 698.46, 698.46, 659.25, 523.25, 587.33, 523.25,
      ];

      notes.forEach((frequency, index) => {
        const oscillator = context!.createOscillator();
        const gain = context!.createGain();

        oscillator.type = "triangle";
        oscillator.frequency.value = frequency;

        const startAt = now + index * 0.23;
        const stopAt = startAt + 0.21;

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.linearRampToValueAtTime(0.07, startAt + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

        oscillator.connect(gain);
        gain.connect(context!.destination);
        oscillator.start(startAt);
        oscillator.stop(stopAt);
      });
    };

    const onFirstInteraction = () => {
      void play();
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
      window.removeEventListener("touchstart", onFirstInteraction);
    };

    const autoplayAttempt = window.setTimeout(() => {
      void play();
    }, 250);

    window.addEventListener("pointerdown", onFirstInteraction, { once: true });
    window.addEventListener("keydown", onFirstInteraction, { once: true });
    window.addEventListener("touchstart", onFirstInteraction, { once: true });

    return () => {
      window.clearTimeout(autoplayAttempt);
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
      window.removeEventListener("touchstart", onFirstInteraction);
      if (context) {
        void context.close();
      }
    };
  }, []);
}

export function CocoBirthdayExperience({ images }: CocoBirthdayExperienceProps) {
  const heroImages = useMemo(
    () => (images.length > 0 ? images : [{ name: "Coco", url: "/next.svg" }]),
    [images],
  );

  const [activeHero, setActiveHero] = useState(0);
  const [lastPop, setLastPop] = useState<{ message: string; image: CocoImage } | null>(
    null,
  );
  const [isBootLoading, setIsBootLoading] = useState(true);
  const [countdown, setCountdown] = useState(INITIAL_COUNTDOWN);
  const [showRevealBurst, setShowRevealBurst] = useState(false);
  const [toasts, setToasts] = useState<Array<{ id: number; message: string }>>([]);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [showCursor, setShowCursor] = useState(false);

  useBirthdayMelody();

  useEffect(() => {
    if (!isBootLoading) {
      return;
    }

    if (countdown <= 0) {
      const revealStart = window.setTimeout(() => {
        setIsBootLoading(false);
        setShowRevealBurst(true);
      }, 120);

      const revealEnd = window.setTimeout(() => {
        setShowRevealBurst(false);
      }, 2100);

      return () => {
        window.clearTimeout(revealStart);
        window.clearTimeout(revealEnd);
      };
    }

    const timer = window.setTimeout(() => {
      setCountdown((current) => current - 1);
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [countdown, isBootLoading]);

  useEffect(() => {
    if (isBootLoading) {
      return;
    }

    const pendingRemovals: number[] = [];

    const pushToast = () => {
      const message =
        cocoToastMessages[Math.floor(Math.random() * cocoToastMessages.length)];
      const id = Date.now() + Math.floor(Math.random() * 100000);

      setToasts((previous) => [...previous, { id, message }].slice(-4));

      const removal = window.setTimeout(() => {
        setToasts((previous) => previous.filter((toast) => toast.id !== id));
      }, 4600);

      pendingRemovals.push(removal);
    };

    const firstToast = window.setTimeout(pushToast, 900);
    const recurring = window.setInterval(pushToast, 5200);

    return () => {
      window.clearTimeout(firstToast);
      window.clearInterval(recurring);
      pendingRemovals.forEach((timeout) => window.clearTimeout(timeout));
    };
  }, [isBootLoading]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveHero((current) => (current + 1) % heroImages.length);
    }, 4000);

    return () => {
      window.clearInterval(interval);
    };
  }, [heroImages.length]);

  useEffect(() => {
    const supportsFinePointer = window.matchMedia("(pointer: fine)").matches;

    if (!supportsFinePointer) {
      return;
    }

    const onMove = (event: MouseEvent) => {
      setShowCursor(true);
      setCursorPosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  const particles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, index) => ({
        id: index,
        left: (index * 7) % 100,
        size: 8 + (index % 6) * 4,
        duration: 8 + (index % 5) * 1.4,
        delay: (index % 10) * 0.7,
        symbol: index % 4 === 0 ? "🐾" : "✨",
      })),
    [],
  );

  const revealBalloons = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        id: index,
        left: 6 + ((index * 8) % 88),
        size: 28 + (index % 4) * 6,
        delay: index * 0.08,
        duration: 2.8 + (index % 5) * 0.2,
      })),
    [],
  );

  const loadingProgress = Math.max(
    0,
    Math.min(100, ((INITIAL_COUNTDOWN - countdown) / INITIAL_COUNTDOWN) * 100),
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0f071e] text-rose-50 selection:bg-fuchsia-400/40 selection:text-rose-100">
      <div className="aurora-layer" />

      <AnimatePresence>
        {isBootLoading && (
          <motion.div
            className="fixed inset-0 z-[140] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_20%_20%,rgba(238,147,255,0.2),transparent_45%),radial-gradient(circle_at_80%_25%,rgba(156,120,255,0.25),transparent_45%),linear-gradient(135deg,#090414_0%,#140927_50%,#210f40_100%)] px-6"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
          >
            <motion.div
              className="w-full max-w-xl rounded-[2rem] border border-rose-100/25 bg-black/35 p-8 text-center shadow-[0_0_80px_rgba(237,148,255,0.35)] backdrop-blur-xl"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-xs uppercase tracking-[0.28em] text-rose-100/70">
                Royal Boot Sequence
              </p>
              <h2 className="mt-3 text-balance text-4xl font-black text-rose-50 sm:text-5xl">
                Loading Coco&apos;s Birthday Gala...
              </h2>
              <p className="mt-3 text-base text-rose-100/80">
                Velvet lights, glitter confetti, and premium meows are on the way.
              </p>

              <div className="mt-8 rounded-full border border-rose-100/30 bg-rose-950/30 p-1">
                <motion.div
                  className="h-2 rounded-full bg-gradient-to-r from-fuchsia-300 via-rose-200 to-amber-200"
                  initial={{ width: "0%" }}
                  animate={{ width: `${loadingProgress}%` }}
                />
              </div>

              <motion.p
                key={countdown}
                className="mt-6 text-6xl font-black text-rose-100"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.2, opacity: 0 }}
              >
                {Math.max(0, countdown)}
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showRevealBurst && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[135] overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-200/70"
              initial={{ scale: 0, opacity: 0.9 }}
              animate={{ scale: 14, opacity: 0 }}
              transition={{ duration: 1.1, ease: "easeOut" }}
            />

            {revealBalloons.map((balloon) => (
              <motion.span
                key={`reveal-balloon-${balloon.id}`}
                className="absolute"
                style={{ left: `${balloon.left}%`, bottom: "-8%", fontSize: balloon.size }}
                initial={{ y: 0, opacity: 0 }}
                animate={{ y: -780, opacity: [0, 1, 0] }}
                transition={{
                  delay: balloon.delay,
                  duration: balloon.duration,
                  ease: "easeOut",
                }}
              >
                🎈
              </motion.span>
            ))}

            <motion.div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: [0.4, 1.2, 1], opacity: [0, 1, 0] }}
              transition={{ duration: 1.4 }}
            >
              ✨🐾✨
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed right-4 top-4 z-[120] flex w-[min(92vw,22rem)] flex-col gap-2 sm:right-6 sm:top-6">
        <AnimatePresence>
          {!isBootLoading &&
            toasts.map((toast) => (
              <motion.div
                key={toast.id}
                className="rounded-2xl border border-rose-100/30 bg-[#1b0f34]/85 px-4 py-3 text-sm text-rose-50 shadow-[0_12px_35px_rgba(161,88,250,0.35)] backdrop-blur"
                initial={{ opacity: 0, x: 24, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 30, scale: 0.95 }}
              >
                <p className="text-[0.66rem] uppercase tracking-[0.2em] text-fuchsia-100/75">
                  Coco Notification
                </p>
                <p className="mt-1">{toast.message}</p>
              </motion.div>
            ))}
        </AnimatePresence>
      </div>

      {showCursor && (
        <motion.div
          className="pointer-events-none fixed z-[100] text-2xl"
          animate={{ x: cursorPosition.x - 10, y: cursorPosition.y - 14 }}
          transition={{ type: "spring", stiffness: 500, damping: 30, mass: 0.3 }}
        >
          🐾
        </motion.div>
      )}

      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {particles.map((particle) => (
          <motion.span
            key={particle.id}
            className="absolute"
            style={{ left: `${particle.left}%`, fontSize: particle.size }}
            initial={{ y: "-12vh", opacity: 0 }}
            animate={{ y: "110vh", opacity: [0, 0.9, 0.2] }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          >
            {particle.symbol}
          </motion.span>
        ))}
      </div>

      <main className="relative z-30 mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 pb-24 pt-14 sm:px-6 lg:px-8">
        <section className="relative rounded-[2.2rem] border border-fuchsia-200/20 bg-[#150c2d]/70 p-6 shadow-[0_0_80px_rgba(233,153,255,0.22)] backdrop-blur-xl sm:p-10">
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2.2rem]">
            <Image
              src={heroImages[activeHero].url}
              alt="Coco bokeh background"
              fill
              className="object-cover opacity-20 blur-3xl"
              sizes="100vw"
            />
          </div>

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <motion.h1
                className="glitter-text text-balance text-5xl font-black tracking-tight text-transparent sm:text-6xl lg:text-7xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                Happy Birthday, Coco 🐾
              </motion.h1>
              <p className="mt-5 max-w-xl text-pretty text-base text-rose-100/90 sm:text-lg">
                Today we celebrate in moonlit velvet: glitter in the air, treats
                overflowing, and one unforgettable gala for the most regal cat in
                the universe.
              </p>
            </div>

            <div className="relative h-[320px] w-full overflow-hidden rounded-[1.8rem] border border-rose-100/25 bg-black/35 shadow-[0_20px_70px_rgba(255,183,247,0.25)] sm:h-[380px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={heroImages[activeHero].name}
                  className="absolute inset-0"
                  initial={{ opacity: 0.15, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.9 }}
                >
                  <Image
                    src={heroImages[activeHero].url}
                    alt={`Coco spotlight ${activeHero + 1}`}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 pb-3">
                {heroImages.map((image, index) => (
                  <button
                    key={image.name}
                    className={`h-2.5 rounded-full transition-all ${
                      index === activeHero
                        ? "w-8 bg-rose-100"
                        : "w-2.5 bg-rose-200/60 hover:bg-rose-100"
                    }`}
                    onClick={() => setActiveHero(index)}
                    aria-label={`Show image ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative overflow-hidden rounded-[1.8rem] border border-fuchsia-200/20 bg-gradient-to-b from-[#1d1137]/80 via-[#1a0f31]/70 to-[#170b2b]/70 p-6 shadow-[0_24px_80px_rgba(164,93,255,0.28)] backdrop-blur-xl sm:p-8">
            <div className="pointer-events-none absolute -right-12 top-10 h-52 w-52 rounded-full bg-fuchsia-300/10 blur-3xl" />
            <h2 className="text-3xl font-bold text-rose-100">Coco Memory Gallery 🖼️</h2>
            <p className="mt-2 max-w-xl text-rose-100/80">
              Tap a portrait to reveal a birthday wish and Coco&apos;s royal memory.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 rounded-3xl border border-rose-200/20 bg-[#2c1850]/35 p-3 sm:grid-cols-3">
              {heroImages.slice(0, 9).map((image, index) => (
                <motion.button
                  key={`${image.name}-memory`}
                  onClick={() => {
                    setActiveHero(index);
                    setLastPop({
                      image,
                      message: birthdayMessages[index % birthdayMessages.length],
                    });
                  }}
                  className={`relative aspect-square overflow-hidden rounded-2xl border transition-all ${
                    activeHero === index
                      ? "border-rose-100 shadow-[0_0_0_2px_rgba(255,227,246,0.4)]"
                      : "border-rose-100/20 hover:border-rose-100/70"
                  }`}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  aria-label={`Select Coco memory ${index + 1}`}
                >
                  <Image
                    src={image.url}
                    alt={`Coco memory ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 40vw, 180px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-transparent" />
                </motion.button>
              ))}
            </div>

            <AnimatePresence>
              {lastPop && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mt-5 flex items-center gap-4 rounded-2xl border border-rose-100/25 bg-black/30 p-3"
                >
                  <div className="relative h-20 w-20 overflow-hidden rounded-xl">
                    <Image
                      src={lastPop.image.url}
                      alt="Coco birthday memory"
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </div>
                  <p className="text-sm text-rose-50 sm:text-base">{lastPop.message}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative overflow-hidden rounded-[1.8rem] border border-amber-200/30 bg-gradient-to-b from-[#2d1a42]/90 via-[#1a0f30]/85 to-[#12071f]/90 p-6 shadow-[0_24px_70px_rgba(255,204,120,0.2)] sm:p-8">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber-300/10 blur-3xl" />
            <div className="pointer-events-none absolute -left-10 bottom-10 h-40 w-40 rounded-full bg-fuchsia-300/10 blur-3xl" />

            <h2 className="text-3xl font-bold text-amber-100">Coco&apos;s Diamond Gallery ✨</h2>
            <p className="mt-2 text-amber-50/80">
              A couture spotlight edit of Coco&apos;s most iconic moments.
            </p>

            <motion.div
              key={`premium-${heroImages[activeHero].name}`}
              className="relative mt-6 aspect-[4/5] overflow-hidden rounded-3xl border border-amber-100/30"
              initial={{ opacity: 0.6, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              <Image
                src={heroImages[activeHero].url}
                alt={`Coco premium spotlight ${activeHero + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 35vw"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent p-4">
                <p className="text-xs uppercase tracking-[0.22em] text-amber-100/80">Royal Selection</p>
                <p className="mt-1 text-sm text-rose-50">Portrait #{activeHero + 1}</p>
              </div>
            </motion.div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {heroImages.slice(0, 8).map((image, index) => (
                <button
                  key={`${image.name}-premium-thumb`}
                  onClick={() => setActiveHero(index)}
                  className={`relative aspect-square overflow-hidden rounded-xl border transition-all ${
                    activeHero === index
                      ? "border-amber-100 shadow-[0_0_0_2px_rgba(255,240,194,0.35)]"
                      : "border-rose-100/20 hover:border-amber-100/60"
                  }`}
                  aria-label={`Show premium image ${index + 1}`}
                >
                  <Image
                    src={image.url}
                    alt={`Coco thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="120px"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-6 text-center text-3xl font-bold text-rose-100 sm:text-4xl">
            Coco&apos;s Royal Stats 👑
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {royalStats.map((stat) => (
              <motion.article
                key={stat.label}
                className="rounded-2xl border border-fuchsia-200/25 bg-[#1a0f31]/80 p-5 shadow-[0_8px_24px_rgba(224,129,255,0.22)]"
                whileHover={{ y: -6, scale: 1.02 }}
              >
                <p className="text-sm uppercase tracking-[0.14em] text-fuchsia-100/70">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-rose-100">{stat.value}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-6 text-center text-3xl font-bold text-rose-100 sm:text-4xl">
            Coco&apos;s Polaroid Wall 📸
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {heroImages.map((image, index) => (
              <motion.figure
                key={`${image.name}-polaroid`}
                className="group rounded-md border border-rose-950/20 bg-rose-50 p-2 text-[#301b4d] shadow-xl"
                initial={{ rotate: -3 + (index % 7), y: index % 2 ? 8 : -4 }}
                whileHover={{ rotate: 0, y: -10, scale: 1.03 }}
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-neutral-200">
                  <Image
                    src={image.url}
                    alt={`Coco polaroid ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </div>
                <figcaption className="mt-2 text-center text-xs font-semibold uppercase tracking-[0.15em]">
                  Coco Moment #{index + 1}
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </section>

        <motion.section
          className="rounded-[1.8rem] border border-amber-200/30 bg-[linear-gradient(160deg,#fde4b6_0%,#f8d7a0_45%,#efca90_100%)] p-6 text-[#482f19] shadow-[0_18px_45px_rgba(234,173,72,0.35)] sm:p-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9 }}
        >
          <h2 className="text-center text-3xl font-bold sm:text-4xl">A Letter to Coco 💌</h2>
          <p className="parchment-script mt-6 text-pretty text-xl leading-relaxed sm:text-2xl">
            Dear Coco,\n
            You turned ordinary days into little fairy tales — every purr a melody,
            every paw-step a tiny miracle. Thank you for the moonlit cuddles, the
            dramatic meows, and the majestic way you claim every pillow in sight.
            May this new year bring endless treats, warm windows, and a kingdom of
            love as grand as your heart.\n
            With all the love in the world,\n
            Your forever fan 💖
          </p>
        </motion.section>

      </main>
    </div>
  );
}