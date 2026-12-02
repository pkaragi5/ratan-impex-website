import { motion, useTransform, type MotionValue } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { ScrollyProduct } from '../data/scrollyProducts';

interface ProductTextOverlaysProps {
  product: ScrollyProduct;
  scrollYProgress: MotionValue<number>;
}

export function ProductTextOverlays({
  product,
  scrollYProgress,
}: ProductTextOverlaysProps) {
  // Beat 1: Opening statement (visible at start, fades out by 0.22)
  const opacity1 = useTransform(scrollYProgress, [0, 0.14, 0.22], [1, 1, 0]);
  const y1 = useTransform(scrollYProgress, [0, 0.22], [0, -36]);

  // Beat 2: Left-aligned flavor / texture reveal (0.23 -> 0.48)
  const opacity2 = useTransform(scrollYProgress, [0.22, 0.29, 0.42, 0.49], [0, 1, 1, 0]);
  const y2 = useTransform(scrollYProgress, [0.22, 0.29, 0.49], [36, 0, -28]);

  // Beat 3: Right-aligned craft / retail channel beat (0.50 -> 0.75)
  const opacity3 = useTransform(scrollYProgress, [0.5, 0.57, 0.69, 0.76], [0, 1, 1, 0]);
  const y3 = useTransform(scrollYProgress, [0.5, 0.57, 0.76], [36, 0, -28]);

  // Beat 4: Final hero packaging reveal (0.77 -> 1.0)
  const opacity4 = useTransform(scrollYProgress, [0.77, 0.84, 0.97, 1], [0, 1, 1, 0.9]);
  const y4 = useTransform(scrollYProgress, [0.77, 0.85], [32, 0]);

  // Scroll cue fades out quickly after initial scroll
  const cueOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {/* Soft top & bottom gradient scrims for guaranteed 4.5:1 legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/70"
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-10 h-full flex flex-col justify-center">
        {/* Beat 1 — Centered Hero Title */}
        <motion.div
          style={{ opacity: opacity1, y: y1 }}
          className="absolute inset-x-4 sm:inset-x-10 top-1/2 -translate-y-1/2 text-center space-y-3 sm:space-y-4"
        >
          <p
            className="font-sans text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: product.accentTextColor }}
          >
            {product.brandName} · Imported by Ratan Impex Pvt. Ltd.
          </p>
          <h1 className="font-display text-4xl sm:text-7xl lg:text-[84px] font-normal tracking-[-0.015em] text-white leading-[1.04] drop-shadow-[0_6px_28px_rgba(0,0,0,0.6)]">
            {product.section1.title}
          </h1>
          <p className="font-sans text-base sm:text-2xl font-normal text-white/90 max-w-2xl mx-auto leading-relaxed drop-shadow-[0_2px_16px_rgba(0,0,0,0.65)]">
            {product.section1.subtitle}
          </p>
        </motion.div>

        {/* Beat 2 — Left-Aligned Story Beat */}
        <motion.div
          style={{ opacity: opacity2, y: y2 }}
          className="absolute left-4 sm:left-12 right-4 sm:right-auto bottom-14 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 max-w-xl space-y-2.5 sm:space-y-3"
        >
          <p
            className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: product.accentTextColor }}
          >
            01. Taste &amp; Texture
          </p>
          <h2 className="font-display text-3xl sm:text-6xl font-normal tracking-[-0.015em] text-white leading-[1.06] drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]">
            {product.section2.title}
          </h2>
          <p className="font-sans text-sm sm:text-lg text-white/90 leading-[1.6] sm:leading-[1.65] drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">
            {product.section2.subtitle}
          </p>
        </motion.div>

        {/* Beat 3 — Right-Aligned Story Beat */}
        <motion.div
          style={{ opacity: opacity3, y: y3 }}
          className="absolute right-4 sm:right-12 left-4 sm:left-auto bottom-14 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 max-w-xl sm:text-right space-y-2.5 sm:space-y-3"
        >
          <p
            className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: product.accentTextColor }}
          >
            02. Ready for Your Shelves
          </p>
          <h2 className="font-display text-3xl sm:text-6xl font-normal tracking-[-0.015em] text-white leading-[1.06] drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]">
            {product.section3.title}
          </h2>
          <p className="font-sans text-sm sm:text-lg text-white/90 leading-[1.6] sm:leading-[1.65] drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">
            {product.section3.subtitle}
          </p>
        </motion.div>

        {/* Beat 4 — Final Packaging Lockup */}
        <motion.div
          style={{ opacity: opacity4, y: y4 }}
          className="absolute inset-x-4 sm:inset-x-10 bottom-14 sm:bottom-28 text-center space-y-2"
        >
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-normal tracking-[-0.015em] text-white leading-[1.06] drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
            {product.section4.title}
          </h2>
          {product.section4.subtitle && (
            <p
              className="font-sans text-sm sm:text-xl font-medium drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]"
              style={{ color: product.accentTextColor }}
            >
              {product.section4.subtitle}
            </p>
          )}
        </motion.div>

        {/* Initial Scroll Cue */}
        <motion.div
          style={{ opacity: cueOpacity }}
          className="absolute bottom-10 sm:bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-white/80"
        >
          <span className="font-sans text-xs font-medium tracking-[0.04em] whitespace-nowrap">
            Scroll to see the pack
          </span>
          <ChevronDown className="w-4 h-4" strokeWidth={1.65} />
        </motion.div>
      </div>
    </div>
  );
}
