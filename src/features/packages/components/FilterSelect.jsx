import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Custom dropdown used by the Packages filters.
 * Keeps the label, icon and chevron perfectly centered in the button
 * and lets us style the menu with the WASLA theme (light + dark).
 */
function FilterSelect({
  icon: Icon,
  label,
  value,
  options,
  onChange,
  defaultKey = 'all',
  align = 'start',
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);

  const selectedIndex = Math.max(0, options.findIndex((o) => o.key === value));
  const selected = options[selectedIndex];
  const isActive = value !== defaultKey;

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const toggle = () => {
    setActive(selectedIndex);
    setOpen((o) => !o);
  };

  const choose = (key) => {
    onChange(key);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        toggle();
        return;
      }
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
    }
    if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      choose(options[active].key);
    }
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold leading-none transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wasla-accent)] ${
          isActive
            ? 'border-[var(--wasla-accent)] bg-[var(--wasla-accent-soft)] text-[var(--wasla-accent-dark)]'
            : 'border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-text)] hover:border-[var(--wasla-border-strong)]'
        }`}
      >
        {Icon && <Icon size={16} className="shrink-0" />}
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span className={isActive ? 'opacity-70' : 'text-[var(--wasla-muted)]'}>{label}</span>
          <span>{selected.label}</span>
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className={`absolute top-[calc(100%+8px)] z-40 max-h-72 min-w-[13rem] overflow-y-auto rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-1.5 shadow-2xl shadow-[var(--wasla-shadow-hover)] ${
            align === 'end' ? 'end-0' : 'start-0'
          }`}
        >
          {options.map((o, i) => {
            const isSelected = o.key === value;
            return (
              <li key={o.key} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => choose(o.key)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-medium transition ${
                    i === active ? 'bg-[var(--wasla-accent-soft)]' : ''
                  } ${isSelected ? 'font-bold text-[var(--wasla-accent-dark)]' : 'text-[var(--wasla-text)]'}`}
                >
                  <span>{o.label}</span>
                  {isSelected && <Check size={16} className="shrink-0 text-[var(--wasla-accent)]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default FilterSelect;