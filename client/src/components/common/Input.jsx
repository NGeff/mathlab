import { forwardRef } from 'react';

export const Input = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div className={className}>
    {label && <label className="label">{label}</label>}
    <input ref={ref} className={error ? 'input-error' : 'input'} {...props} />
    {error && <p className="text-sm text-red-600 mt-1 font-semibold">{error}</p>}
  </div>
));

export const TextArea = forwardRef(({ label, error, className = '', rows = 4, ...props }, ref) => (
  <div className={className}>
    {label && <label className="label">{label}</label>}
    <textarea ref={ref} rows={rows} className={error ? 'input-error' : 'input'} {...props} />
    {error && <p className="text-sm text-red-600 mt-1 font-semibold">{error}</p>}
  </div>
));

export const Select = forwardRef(({ label, error, options, className = '', ...props }, ref) => (
  <div className={className}>
    {label && <label className="label">{label}</label>}
    <select ref={ref} className={error ? 'input-error' : 'input'} {...props}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
    {error && <p className="text-sm text-red-600 mt-1 font-semibold">{error}</p>}
  </div>
));