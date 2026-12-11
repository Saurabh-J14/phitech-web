import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import clsx from 'clsx';

const SPRING = { stiffness: 100, damping: 15, mass: 0.1 };
const GAP = 8;

const ARROW = {
  top: '-bottom-0.5 left-1/2 -translate-x-1/2',
  bottom: '-top-0.5 left-1/2 -translate-x-1/2',
  left: '-right-0.5 top-1/2 -translate-y-1/2',
  right: '-left-0.5 top-1/2 -translate-y-1/2',
};

const OFFSET = {
  top: { y: GAP },
  bottom: { y: -GAP },
  left: { x: GAP },
  right: { x: -GAP },
};

function anchorStyle(placement, c) {
  const positions = {
    top: { left: c.left + c.width / 2, top: c.top - GAP, transform: 'translate(-50%, -100%)' },
    bottom: { left: c.left + c.width / 2, top: c.top + c.height + GAP, transform: 'translate(-50%, 0)' },
    left: { left: c.left - GAP, top: c.top + c.height / 2, transform: 'translate(-100%, -50%)' },
    right: { left: c.left + c.width + GAP, top: c.top + c.height / 2, transform: 'translate(0, -50%)' },
  };
  const p = positions[placement] ?? positions.top;
  return { position: 'fixed', left: `${p.left}px`, top: `${p.top}px`, transform: p.transform, zIndex: 99999, pointerEvents: 'none' };
}

export default function LiquidTooltip({ text, children, className, popupClassName, placement = 'top' }) {
  const [isHovered, setIsHovered] = useState(false);
  const [effectivePlacement, setEffectivePlacement] = useState(placement);
  const [coords, setCoords] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const triggerRef = useRef(null);

  const value = useMotionValue(0);
  const rotate = useSpring(useTransform(value, [-100, 100], [-45, 45]), SPRING);
  const springValue = useSpring(value, SPRING);

  useEffect(() => setEffectivePlacement(placement), [placement]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setCoords({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });

    const space = {
      left: rect.left,
      right: window.innerWidth - rect.right,
      top: rect.top,
      bottom: window.innerHeight - rect.bottom,
    };
    const flip = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' };
    const threshold = placement === 'left' || placement === 'right' ? 150 : 60;
    const opposite = flip[placement];
    setEffectivePlacement(space[placement] < threshold && space[opposite] > space[placement] ? opposite : placement);
  }, [placement]);

  useEffect(() => {
    if (!isHovered) return;
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isHovered, updatePosition]);

  const isVertical = effectivePlacement === 'top' || effectivePlacement === 'bottom';

  const handleMouseMove = (event) => {
    if (isVertical) value.set(event.nativeEvent.offsetX - event.currentTarget.offsetWidth / 2);
    else value.set(event.nativeEvent.offsetY - event.currentTarget.offsetHeight / 2);
  };

  const offset = OFFSET[effectivePlacement] ?? OFFSET.top;
  const motionStyle = isVertical ? { x: springValue, rotate } : { y: springValue, rotate };

  return (
    <>
      <span
        ref={triggerRef}
        className={clsx('relative inline-flex', className)}
        onMouseEnter={() => {
          // Touch screens fire a fake hover on tap that never ends, so skip the tooltip there.
          if (window.matchMedia('(hover: none)').matches) return;
          updatePosition();
          setIsHovered(true);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          value.set(0);
        }}
        onMouseMove={handleMouseMove}
      >
        {children}
      </span>

      {createPortal(
        <AnimatePresence>
          {isHovered && (
            <div style={anchorStyle(effectivePlacement, coords)}>
              <motion.div
                initial={{ opacity: 0, scale: 0.6, ...offset }}
                animate={{ opacity: 1, scale: 1, ...(isVertical ? { y: 0 } : { x: 0 }), transition: { type: 'spring', stiffness: 260, damping: 20 } }}
                exit={{ opacity: 0, scale: 0.6, ...offset }}
                style={motionStyle}
                className={clsx(
                  'relative flex select-none flex-col items-center justify-center whitespace-nowrap rounded-xl bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-100 shadow-xl dark:bg-neutral-100 dark:text-neutral-900',
                  popupClassName,
                )}
              >
                <span className="relative z-10 tracking-tight">{text}</span>
                <div className={clsx('absolute h-2 w-2 rotate-45 bg-neutral-900 dark:bg-neutral-100', ARROW[effectivePlacement])} />
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
