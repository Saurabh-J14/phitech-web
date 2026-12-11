import { ChevronDown } from 'lucide-react';

export default function Select({ label, value, onChange, options, placeholder = 'Select…', loading, disabled }) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      <div className="relative">
        <select
          className="field appearance-none pr-9"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled || loading}
        >
          <option value="">{loading ? 'Loading…' : placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
      </div>
    </label>
  );
}
