import { useState } from 'react';
import { motion } from 'motion/react';
import clsx from 'clsx';

export default function AnimatedTabs({ tabs, activeTab, onChange, className, layoutId = 'active-pill' }) {
  const [hoveredTab, setHoveredTab] = useState(null);

  return (
    <div
      className={clsx(
        'flex max-w-full flex-row flex-nowrap items-center gap-1 rounded-full border border-black/5 bg-white/60 p-1 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/60',
        className,
      )}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const isHovered = hoveredTab === tab.id;

        return (
          <motion.button
            key={tab.id}
            type="button"
            onClick={() => {
              onChange(tab.id);
              setHoveredTab(null);
            }}
            onMouseEnter={() => setHoveredTab(tab.id)}
            onMouseLeave={() => setHoveredTab(null)}
            onTouchStart={() => setHoveredTab(null)}
            whileTap={{ scale: 0.95 }}
            className={clsx(
              'relative z-10 min-h-9 cursor-pointer whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold outline-none transition-colors duration-200 sm:min-h-8 sm:px-4 sm:py-1.5 sm:text-sm',
              isActive ? 'text-white dark:text-black' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200',
            )}
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 z-[-1] rounded-full bg-black shadow-xl dark:bg-white dark:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.9 }}
              />
            )}
            {isHovered && !isActive && (
              <motion.div
                layoutId={`${layoutId}-hover`}
                className="absolute inset-0 z-[-1] rounded-full bg-black/5 dark:bg-white/5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">{tab.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
