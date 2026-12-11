import icon from '@/assets/phitech-icon.svg';

export default function AppIcon({ className = 'h-9 w-9' }) {
  return <img src={icon} alt="PhiTech" className={`shrink-0 rounded-xl shadow-lg shadow-[#1d3f94]/30 ${className}`} />;
}
