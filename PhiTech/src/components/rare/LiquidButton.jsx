import { useId, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import clsx from 'clsx';

const DROP_VARIANTS = (duration, delay, fallDistance = 85) => ({
  initial: { y: 0, scale: 0, opacity: 0, transition: { duration: 0.2, ease: 'easeOut' } },
  hover: {
    y: [0, 5, 18, 32, fallDistance * 0.7, fallDistance],
    scale: [0, 1.15, 1, 1, 0.85, 0],
    scaleX: [0.8, 1.45, 0.65, 1.18, 0.92, 0.55],
    scaleY: [0.8, 0.68, 1.65, 0.92, 1.08, 0.55],
    opacity: [0, 1, 1, 1, 0.85, 0],
    transition: {
      duration,
      repeat: Infinity,
      ease: ['easeOut', 'easeInOut', 'easeIn', 'easeIn', 'easeIn'],
      times: [0, 0.22, 0.48, 0.6, 0.82, 1],
      delay,
    },
  },
});

function LiquidDrop({ left, size, delay, duration, mouseX, backgroundColor, activeState }) {
  const factor = duration * 4.5;
  const x = useTransform(mouseX, [-150, 150], [-factor, factor]);
  return (
    <motion.div
      className={clsx('pointer-events-none absolute bottom-1 -z-10 rounded-lg will-change-transform', size, backgroundColor)}
      style={{ left, x }}
      initial="initial"
      animate={activeState}
      variants={DROP_VARIANTS(duration, delay)}
    />
  );
}

function CursorFollowerDrop({ cursorPercent, backgroundColor, activeState }) {
  const left = useTransform(cursorPercent, (p) => `${p}%`);
  return (
    <motion.div
      className={clsx('pointer-events-none absolute bottom-1 -z-10 h-4.5 w-4.5 rounded-lg will-change-transform md:h-5 md:w-5', backgroundColor)}
      style={{ left }}
      initial="initial"
      animate={activeState}
      variants={DROP_VARIANTS(1.25, 0.1, 82)}
    />
  );
}

export default function LiquidButton({
  text = 'Hover me',
  children,
  className,
  buttonClassName,
  backgroundColor = 'bg-black dark:bg-orange-400',
  textColor = 'text-white dark:text-neutral-50',
  isDripping = false,
  type = 'button',
  disabled = false,
  onClick,
  ...props
}) {
  const containerRef = useRef(null);
  const filterId = `liquid-goo-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const mouseX = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 320, damping: 22 });
  const [isHovered, setIsHovered] = useState(false);
  const cursorPercent = useMotionValue(50);
  const springCursorPercent = useSpring(cursorPercent, { stiffness: 280, damping: 24 });

  const track = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    mouseX.set(relativeX - rect.width / 2);
    cursorPercent.set(Math.max(16, Math.min(84, (relativeX / rect.width) * 100)));
  };

  const stop = () => {
    setIsHovered(false);
    mouseX.set(0);
  };

  const activeState = !disabled && (isDripping || isHovered) ? 'hover' : 'initial';
  const content = children || text;

  return (
    <div
      ref={containerRef}
      className={clsx('relative inline-flex select-none items-center justify-center', className)}
      onMouseMove={(e) => track(e.clientX)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={stop}
      onTouchStart={(e) => {
        setIsHovered(true);
        if (e.touches.length) track(e.touches[0].clientX);
      }}
      onTouchMove={(e) => e.touches.length && track(e.touches[0].clientX)}
      onTouchEnd={stop}
      onTouchCancel={stop}
    >
      <svg className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB" x="-30%" y="-20%" width="160%" height="380%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <motion.button
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={clsx(
          'group relative inline-flex cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70',
          buttonClassName,
        )}
        whileHover={disabled ? undefined : { scale: 1.025 }}
        whileTap={disabled ? undefined : { scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 450, damping: 22 }}
        {...props}
      >
        <div className="relative z-10 w-full rounded-lg" style={{ filter: `url(#${filterId})` }}>
          <div
            className={clsx(
              'relative z-10 flex min-h-[46px] w-full min-w-[144px] items-center justify-center overflow-hidden rounded-lg px-7 py-2.5 transition-colors duration-200',
              'shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.7),inset_0_-2px_4px_rgba(0,0,0,0.12),0_4px_12px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.85),inset_0_-2px_5px_rgba(0,0,0,0.25),0_6px_18px_rgba(0,0,0,0.5)]',
              backgroundColor,
            )}
          >
            <span className="invisible flex select-none items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-wide md:text-base">
              {content}
            </span>
            <div className="pointer-events-none absolute inset-x-3 top-0.5 h-[38%] rounded-t-full bg-gradient-to-b from-white/35 via-white/10 to-transparent dark:from-white/45 dark:via-white/15" />
          </div>

          <LiquidDrop left="16%" size="w-3.5 h-3.5 md:w-4 md:h-4" delay={0.05} duration={1.25} mouseX={springX} backgroundColor={backgroundColor} activeState={activeState} />
          <LiquidDrop left="35%" size="w-4.5 h-4.5 md:w-5 md:h-5" delay={0.45} duration={1.4} mouseX={springX} backgroundColor={backgroundColor} activeState={activeState} />
          <LiquidDrop left="65%" size="w-3 h-3 md:w-3.5 md:h-3.5" delay={0.85} duration={1.15} mouseX={springX} backgroundColor={backgroundColor} activeState={activeState} />
          <LiquidDrop left="84%" size="w-4 h-4 md:w-4.5 md:h-4.5" delay={0.2} duration={1.35} mouseX={springX} backgroundColor={backgroundColor} activeState={activeState} />
          <CursorFollowerDrop cursorPercent={springCursorPercent} backgroundColor={backgroundColor} activeState={activeState} />
        </div>

        <span
          className={clsx(
            'pointer-events-none absolute inset-0 z-20 flex select-none items-center justify-center gap-2 whitespace-nowrap px-7 py-2.5 text-sm font-semibold tracking-wide transition-colors md:text-base',
            textColor,
          )}
        >
          {content}
        </span>
      </motion.button>
    </div>
  );
}
