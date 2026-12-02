import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import ModalShell from '@/components/ModalShell';
import { filterSelectOptions, SELECT_SEARCH_THRESHOLD } from '@/components/selectModalSearch';

export interface SelectModalOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface SelectModalFieldProps {
  value: string;
  options: SelectModalOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  modalTitle: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function SelectModalField({
  value,
  options,
  onChange,
  ariaLabel,
  modalTitle,
  placeholder = 'Seleccionar',
  disabled = false,
  className = '',
}: SelectModalFieldProps) {
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [query, setQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const typeaheadRef = useRef('');
  const selectedOption = options.find((option) => option.value === value);
  const searchable = options.length > SELECT_SEARCH_THRESHOLD;
  const visibleOptions = searchable ? filterSelectOptions(options, query) : options;
  const optionsRef = useRef(visibleOptions);
  optionsRef.current = visibleOptions;

  useEffect(() => {
    if (!open) return undefined;
    const triggerElement = triggerRef.current;
    const scrollContainer = document.querySelector<HTMLElement>('[data-app-scroll-container]');
    const previousOverflowY = scrollContainer?.style.overflowY;
    const previousOverscrollBehavior = scrollContainer?.style.overscrollBehavior;

    if (scrollContainer) {
      scrollContainer.style.overflowY = 'hidden';
      scrollContainer.style.overscrollBehavior = 'none';
    }

    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      triggerElement?.focus();
      if (scrollContainer) {
        scrollContainer.style.overflowY = previousOverflowY ?? '';
        scrollContainer.style.overscrollBehavior = previousOverscrollBehavior ?? '';
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open || document.activeElement === searchRef.current) return;
    const enabledOptions = optionsRef.current.map((option, index) => (!option.disabled ? index : -1)).filter((index) => index >= 0);
    const nextIndex = enabledOptions.includes(focusedIndex) ? focusedIndex : enabledOptions[0];
    if (nextIndex !== undefined) optionRefs.current[nextIndex]?.focus();
    else dialogRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus();
  }, [focusedIndex, open]);

  const selectOption = (option: SelectModalOption) => {
    if (option.disabled) return;
    setOpen(false);
    onChange(option.value);
  };

  const handleListboxKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabledOptions = visibleOptions.map((option, index) => (!option.disabled ? index : -1)).filter((index) => index >= 0);
    if (enabledOptions.length === 0) return;
    const currentPosition = Math.max(0, enabledOptions.indexOf(focusedIndex));
    let nextIndex: number | undefined;

    if (event.key === 'ArrowDown') nextIndex = enabledOptions[(currentPosition + 1) % enabledOptions.length];
    else if (event.key === 'ArrowUp') nextIndex = enabledOptions[(currentPosition - 1 + enabledOptions.length) % enabledOptions.length];
    else if (event.key === 'Home') nextIndex = enabledOptions[0];
    else if (event.key === 'End') nextIndex = enabledOptions[enabledOptions.length - 1];
    else if (event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      typeaheadRef.current += event.key.toLocaleLowerCase();
      const start = currentPosition + 1;
      const orderedOptions = [...enabledOptions.slice(start), ...enabledOptions.slice(0, start)];
      nextIndex = orderedOptions.find((index) => visibleOptions[index].label.toLocaleLowerCase().startsWith(typeaheadRef.current));
      window.setTimeout(() => { typeaheadRef.current = ''; }, 500);
    } else return;

    event.preventDefault();
    if (nextIndex !== undefined) setFocusedIndex(nextIndex);
  };

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab' || !dialogRef.current) return;
    const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input'))
      .filter((element) => element.tabIndex >= 0);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={`${ariaLabel}: ${selectedOption?.label ?? placeholder}`}
        className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 text-left text-sm shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        style={{
          backgroundColor: 'var(--tenant-surface)',
          borderColor: 'var(--tenant-border)',
          color: 'var(--tenant-text)',
          outlineColor: 'var(--tenant-primary)',
        }}
        disabled={disabled}
        onClick={() => {
          const selectedIndex = options.findIndex((option) => option.value === value && !option.disabled);
          const firstEnabledIndex = options.findIndex((option) => !option.disabled);
          setFocusedIndex(selectedIndex >= 0 ? selectedIndex : Math.max(0, firstEnabledIndex));
          setQuery('');
          setOpen(true);
        }}
        ref={triggerRef}
        type="button"
      >
        <span className="min-w-0 flex-1 truncate" style={{ color: selectedOption ? 'var(--tenant-text)' : 'var(--tenant-muted)' }}>
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDown aria-hidden="true" className="shrink-0" size={16} style={{ color: 'var(--tenant-primary)' }} />
      </button>

      {open && (
        <ModalShell
          title={modalTitle}
          subtitle={searchable && query.trim() ? `${visibleOptions.length} de ${options.length} opciones` : `${options.length} opciones`}
          closeLabel="Cerrar selector"
          onClose={() => setOpen(false)}
          size="lg"
          contentRef={dialogRef}
          onKeyDown={handleDialogKeyDown}
        >
            {searchable && (
              <div className="relative border-b px-3 py-2" style={{ borderColor: 'var(--tenant-border)' }}>
                <Search aria-hidden="true" className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2" size={15} style={{ color: 'var(--tenant-muted)' }} />
                <input
                  aria-label={`Buscar en ${modalTitle}`}
                  autoComplete="off"
                  className="min-h-10 w-full rounded-xl border py-2 pl-9 pr-3 text-sm focus-visible:outline focus-visible:outline-2"
                  onChange={(event) => { setQuery(event.target.value); setFocusedIndex(0); }}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowDown') return;
                    event.preventDefault();
                    const first = visibleOptions.findIndex((option) => !option.disabled);
                    if (first >= 0) { setFocusedIndex(first); optionRefs.current[first]?.focus(); }
                  }}
                  placeholder="Buscar por nombre o músculo"
                  ref={searchRef}
                  style={{ backgroundColor: 'var(--tenant-surface)', borderColor: 'var(--tenant-border)', color: 'var(--tenant-text)', outlineColor: 'var(--tenant-primary)' }}
                  type="search"
                  value={query}
                />
              </div>
            )}
            <div className={`${searchable ? 'max-h-[calc(min(78vh,620px)-124px)]' : 'max-h-[calc(min(78vh,620px)-68px)]'} overscroll-contain overflow-y-auto p-2`} onKeyDown={handleListboxKeyDown} role="listbox" aria-label={ariaLabel}>
              {visibleOptions.map((option, index) => {
                const selected = option.value === value;
                return (
                  <button
                    key={option.value}
                    aria-disabled={option.disabled || undefined}
                    aria-selected={selected}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset ${option.disabled ? 'cursor-not-allowed opacity-40' : ''}`}
                    style={selected
                      ? { backgroundColor: 'var(--tenant-primary)', color: 'var(--tenant-on-primary, var(--tenant-background))', fontWeight: 600 }
                      : { backgroundColor: 'transparent', color: 'var(--tenant-text)' }}
                    disabled={option.disabled}
                    onClick={(event) => {
                      event.stopPropagation();
                      selectOption(option);
                    }}
                    onPointerDown={(event) => event.stopPropagation()}
                    role="option"
                    ref={(element) => { optionRefs.current[index] = element; }}
                    tabIndex={focusedIndex === index ? 0 : -1}
                    type="button"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{option.label}</span>
                      {option.description && <span className="mt-0.5 block truncate text-[10px]" style={{ color: selected ? 'var(--tenant-on-primary, var(--tenant-background))' : 'var(--tenant-muted)' }}>{option.description}</span>}
                    </span>
                    {selected && <Check aria-hidden="true" className="shrink-0" size={16} style={{ color: 'var(--tenant-on-primary, var(--tenant-background))' }} />}
                  </button>
                );
              })}
              {options.length === 0 && <p className="px-3 py-8 text-center text-xs" style={{ color: 'var(--tenant-muted)' }}>No hay opciones disponibles.</p>}
              {options.length > 0 && visibleOptions.length === 0 && <p className="px-3 py-8 text-center text-xs" role="status" style={{ color: 'var(--tenant-muted)' }}>Sin resultados para “{query.trim()}”.</p>}
            </div>
        </ModalShell>
      )}
    </>
  );
}
