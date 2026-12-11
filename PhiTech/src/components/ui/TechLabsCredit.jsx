import logo from '@/assets/techlabs-logo.png';

export default function TechLabsCredit({ className = '', size = 'h-7' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="text-[11px] font-medium uppercase tracking-wider text-ink-400">Developed by</span>
      <span className="inline-flex items-center rounded-md bg-white px-2 py-1 ring-1 ring-line/[0.08]">
        <img src={logo} alt="TechLabs – An ISO 9001:2015 Company" className={`${size} w-auto`} />
      </span>
    </div>
  );
}
