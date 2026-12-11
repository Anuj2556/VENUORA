import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Custom round-edged popover select matching the Venuora theme.
 */
export default function CustomSelect({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  labelClassName = 'block text-xs font-semibold uppercase text-brand-navy-500',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label id={`${id}-label`} htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? `${id}-label ${id}` : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`mt-1 flex w-full items-center justify-between rounded-xl border bg-white py-2 pl-3.5 pr-5 text-left text-sm transition focus:outline-none ${
          open
            ? 'border-brand-coral-500 ring-2 ring-brand-coral-500/20'
            : 'border-brand-navy-200 hover:border-brand-coral-300'
        }`}
      >
        <span className={selectedOption ? 'text-brand-navy truncate' : 'text-brand-navy-400 truncate'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 translate-x-1 text-brand-coral-500 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={label ? `${id}-label` : undefined}
          className="absolute left-0 z-40 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-brand-coral-100 bg-white p-1.5 shadow-xl ring-1 ring-brand-navy/5"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                  isSelected
                    ? 'bg-brand-coral-500 font-semibold text-white shadow-sm'
                    : 'text-brand-navy-700 hover:bg-brand-coral-50 hover:text-brand-coral-700 hover:shadow-[0_0_12px_rgba(255,114,94,0.28)]'
                }`}
              >
                <span>{option.label}</span>
                {isSelected && <Check className="h-4 w-4 shrink-0" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
