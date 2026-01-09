"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface TileTransform {
  y: number;
  z: number;
  rotateZ: number;
  scale: number;
}

// All tiles enter from bottom with varying distances and rotations
const INITIAL_TRANSFORMS: TileTransform[] = [
  // Row 0
  { y: 800, z: -300, rotateZ: -15, scale: 0.8 },   // col 0
  { y: 650, z: -400, rotateZ: 12, scale: 0.75 },   // col 1
  { y: 900, z: -250, rotateZ: -10, scale: 0.85 },  // col 2
  
  // Row 1
  { y: 550, z: -350, rotateZ: 18, scale: 0.78 },   // col 0
  { y: 700, z: -280, rotateZ: -14, scale: 0.82 },  // col 1
  { y: 600, z: -320, rotateZ: 8, scale: 0.8 },     // col 2
  
  // Row 2
  { y: 750, z: -380, rotateZ: -20, scale: 0.72 },  // col 0
  { y: 500, z: -300, rotateZ: 16, scale: 0.85 },   // col 1
  { y: 850, z: -420, rotateZ: -12, scale: 0.7 },   // col 2
  
  // Row 3
  { y: 620, z: -340, rotateZ: 14, scale: 0.76 },   // col 0
  { y: 780, z: -360, rotateZ: -18, scale: 0.74 },  // col 1
  { y: 680, z: -290, rotateZ: 10, scale: 0.82 },   // col 2
];

// Stagger start times - all end at 1.0 (same time)
// Earlier start = longer animation duration for that tile
const TILE_START_PROGRESS: number[] = [
  0.05,  // tile 0
  0.12,  // tile 1
  0.0,   // tile 2 - starts first
  0.18,  // tile 3
  0.08,  // tile 4
  0.22,  // tile 5
  0.15,  // tile 6
  0.03,  // tile 7
  0.20,  // tile 8
  0.10,  // tile 9
  0.25,  // tile 10 - starts last
  0.06,  // tile 11
];

const END_PROGRESS = 0.92; // All tiles finish here

const DEFAULT_IMAGES = [
  "/tiles/01.jpg",
  "/tiles/02.jpg",
  "/tiles/03.jpg",
  "/tiles/04.jpg",
  "/tiles/05.jpg",
  "/tiles/06.jpg",
  "/tiles/07.jpg",
  "/tiles/08.jpg",
  "/tiles/09.jpg",
  "/tiles/10.jpg",
  "/tiles/11.jpg",
  "/tiles/12.jpg",
];

interface WarpEndSectionProps {
  images?: string[];
  pinDuration?: string;
}

export default function WarpEndSection({
  images = DEFAULT_IMAGES,
  pinDuration = "200%",
}: WarpEndSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<(HTMLDivElement | null)[]>([]);
  const pillRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [gridRects, setGridRects] = useState<DOMRect[]>([]);
  const [stageRect, setStageRect] = useState<DOMRect | null>(null);
  const [isReady, setIsReady] = useState(false);

  const measureGrid = useCallback(() => {
    if (!gridRef.current || !stageRef.current) return;

    const stageBox = stageRef.current.getBoundingClientRect();
    setStageRect(stageBox);

    const cells = gridRef.current.querySelectorAll(".warp-grid-cell");
    const rects: DOMRect[] = [];

    cells.forEach((cell) => {
      rects.push(cell.getBoundingClientRect());
    });

    setGridRects(rects);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    measureGrid();
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, [measureGrid]);

  useEffect(() => {
    if (prefersReducedMotion || !isReady || gridRects.length === 0 || !stageRect) return;

    const section = sectionRef.current;
    const stage = stageRef.current;
    const pill = pillRef.current;
    const tiles = tilesRef.current.filter(Boolean) as HTMLDivElement[];

    if (!section || !stage || !pill || tiles.length === 0) return;

    gsap.set(tiles, { visibility: "visible" });

    // Set initial positions - tiles in column lanes, coming from bottom
    tiles.forEach((tile, i) => {
      const init = INITIAL_TRANSFORMS[i];
      const rect = gridRects[i];
      if (!rect) return;

      // Final X position (column lane) - tiles start in their lane
      const finalX = rect.left - stageRect.left + rect.width / 2 - stageRect.width / 2;

      gsap.set(tile, {
        x: finalX,
        y: init.y,
        z: init.z,
        rotateZ: init.rotateZ,
        rotateX: 0,
        rotateY: 0,
        scale: init.scale,
        opacity: 0,
      });
    });

    gsap.set(pill, { opacity: 0, y: 30 });

    const tl = gsap.timeline({ paused: true });
    tlRef.current = tl;

    // Pill fades in early
    tl.to(pill, { opacity: 1, y: 0, duration: 0.15, ease: "power2.out" }, 0);

    tiles.forEach((tile, i) => {
      const rect = gridRects[i];
      if (!rect) return;

      // Final Y position relative to stage center
      const finalY = rect.top - stageRect.top + rect.height / 2 - stageRect.height / 2;

      const startTime = TILE_START_PROGRESS[i];
      const duration = END_PROGRESS - startTime;

      // Fade in quickly at start
      tl.to(
        tile,
        {
          opacity: 1,
          duration: duration * 0.3,
          ease: "power2.out",
        },
        startTime
      );

      // Main animation to final position - all end at same time
      tl.to(
        tile,
        {
          y: finalY,
          z: 0,
          rotateZ: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: duration,
          ease: "power3.out",
        },
        startTime
      );
    });

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: `+=${pinDuration}`,
      pin: true,
      scrub: 1,
      animation: tl,
      invalidateOnRefresh: true,
      anticipatePin: 1,
    });
    stRef.current = st;

    return () => {
      tl.kill();
      st.kill();
    };
  }, [prefersReducedMotion, isReady, gridRects, stageRect, pinDuration]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let resizeTimeout: NodeJS.Timeout;

    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        measureGrid();

        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      }, 150);
    };

    const ro = new ResizeObserver(handleResize);
    if (sectionRef.current) ro.observe(sectionRef.current);

    window.addEventListener("resize", handleResize);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimeout);
    };
  }, [prefersReducedMotion, measureGrid]);

  if (prefersReducedMotion) {
    return (
      <section className="warp-end warp-end--reduced relative min-h-screen bg-black">
        <div className="warp-grid mx-auto grid max-w-6xl grid-cols-3 gap-1 p-4">
          {images.slice(0, 12).map((src, i) => (
            <div key={i} className="warp-tile-static relative aspect-[4/3] overflow-hidden">
              <Image src={src} alt={`Tile ${i + 1}`} fill sizes="33vw" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="warp-pill fixed bottom-8 left-1/2 -translate-x-1/2">
          <nav className="flex items-center gap-1 rounded-full bg-zinc-900/80 px-2 py-2 backdrop-blur-md">
            <a className="rounded-full bg-white px-5 py-2 text-sm font-medium text-black">HOME</a>
            <a className="px-4 py-2 text-sm text-white/80 hover:text-white">ABOUT</a>
            <a className="px-4 py-2 text-sm text-white/80 hover:text-white">CONTACT</a>
            <a className="flex items-center gap-1 px-4 py-2 text-sm text-white/80 hover:text-white">
              MORE
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </a>
          </nav>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="warp-end relative h-screen w-full overflow-hidden bg-black">
      <div
        ref={stageRef}
        className="warp-stage absolute inset-0 flex items-center justify-center"
        style={{ perspective: "1000px", perspectiveOrigin: "50% 50%" }}
      >
        {/* Hidden grid for measuring final positions */}
        <div
          ref={gridRef}
          className="warp-grid pointer-events-none absolute grid w-full max-w-6xl grid-cols-3 gap-1 px-4 opacity-0"
          aria-hidden="true"
        >
          {images.slice(0, 12).map((_, i) => (
            <div key={i} className="warp-grid-cell aspect-[4/3]" />
          ))}
        </div>

        {/* Animated tiles */}
        {images.slice(0, 12).map((src, i) => (
          <div
            key={i}
            ref={(el) => {
              tilesRef.current[i] = el;
            }}
            className="warp-tile"
            data-i={i}
            style={{
              position: "absolute",
              width: stageRect && gridRects[i] ? gridRects[i].width : "30%",
              height: stageRect && gridRects[i] ? gridRects[i].height : "auto",
              aspectRatio: "4/3",
              visibility: "hidden",
              willChange: "transform, opacity",
              transformStyle: "flat",
              backfaceVisibility: "hidden",
            }}
          >
            <div className="relative h-full w-full overflow-hidden">
              <Image
                src={src}
                alt={`Tile ${i + 1}`}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover"
                priority={i < 6}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Navigation pill */}
      <div
        ref={pillRef}
        className="warp-pill fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
        style={{ willChange: "transform, opacity" }}
      >
        <nav className="flex items-center gap-1 rounded-full bg-zinc-900/80 px-2 py-2 backdrop-blur-md border border-white/10">
          <a className="rounded-full bg-white px-5 py-2 text-sm font-medium text-black transition-colors cursor-pointer">
            HOME
          </a>
          <a className="px-4 py-2 text-sm text-white/80 hover:text-white transition-colors cursor-pointer">
            ABOUT
          </a>
          <a className="px-4 py-2 text-sm text-white/80 hover:text-white transition-colors cursor-pointer">
            CONTACT
          </a>
          <a className="flex items-center gap-1 px-4 py-2 text-sm text-white/80 hover:text-white transition-colors cursor-pointer">
            MORE
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </a>
        </nav>
      </div>
    </section>
  );
}
