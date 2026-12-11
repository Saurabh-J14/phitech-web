export default function Wordmark({ className = 'text-base' }) {
  return (
    <span className={`font-extrabold tracking-tight ${className}`}>
      <span className="text-mark-red">Phi</span>
      <span className="text-mark-blue">Tech</span>
    </span>
  );
}
