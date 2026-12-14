import clsx from 'clsx';

// A window with a side panel. The panel fills in when the menu is open and empties
// when it is closed; on hover a small arrow shows which way the click will move it.
// Put the "group" class on the button so the hover arrow works.
export default function SidebarToggleIcon({ open, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={clsx('h-5 w-5', className)}
    >
      <defs>
        <clipPath id="sidebar-toggle-frame">
          <rect x="3" y="4" width="18" height="16" rx="3" />
        </clipPath>
      </defs>

      {/* Side panel: slides in from the left when open */}
      <g clipPath="url(#sidebar-toggle-frame)">
        <rect
          x="3"
          y="4"
          width="6"
          height="16"
          fill="currentColor"
          stroke="none"
          className={clsx(
            'origin-left transition-[transform,opacity] duration-300 ease-out [transform-box:fill-box]',
            open ? 'scale-x-100 opacity-25' : 'scale-x-0 opacity-0',
          )}
        />
      </g>

      {/* Window frame */}
      <rect x="3" y="4" width="18" height="16" rx="3" />

      {/* Divider between panel and page: moves with the panel */}
      <line
        x1="9"
        y1="4"
        x2="9"
        y2="20"
        className={clsx('transition-transform duration-300 ease-out', open ? 'translate-x-0' : '-translate-x-[1.5px]')}
      />

      {/* Hover arrow: points left to close, right to open */}
      <path
        d={open ? 'M15.5 9.5 13 12l2.5 2.5' : 'M13.5 9.5 16 12l-2.5 2.5'}
        className="opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </svg>
  );
}
