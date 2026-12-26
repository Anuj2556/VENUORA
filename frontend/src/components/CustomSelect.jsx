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
  labelClassName = 'block text-xs font-semibold uppercase text-muted',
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
        className={`mt-1 flex w-full items-center justify-between rounded-xl border bg-card py-2 pl-3.5 pr-5 text-left text-sm transition focus:outline-none ${
          open ? 'border-primary ring-2 ring-primary/25' : 'border-border hover:border-primary/50'
        }`}
      >
        <span className={selectedOption ? 'text-foreground truncate' : 'text-muted truncate'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 -translate-x-1 text-primary transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={label ? `${id}-label` : undefined}
          className="absolute left-0 z-40 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-border bg-card p-1.5 shadow-xl"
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
                    ? 'bg-primary font-semibold text-white shadow-sm'
                    : 'text-foreground hover:bg-primary/10 hover:text-primary'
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
