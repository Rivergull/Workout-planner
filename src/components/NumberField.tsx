import { useEffect, useState, type InputHTMLAttributes } from 'react';
import { fmtNum } from '../lib/util';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: number | null;
  onCommit: (v: number | null) => void;
  integer?: boolean;
};

/** Numeric input that keeps a local draft so typing "12." isn't clobbered. */
export function NumberField({ value, onCommit, integer, ...rest }: Props) {
  const [draft, setDraft] = useState(value == null ? '' : fmtNum(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(value == null ? '' : fmtNum(value));
  }, [value, focused]);

  return (
    <input
      {...rest}
      type="text"
      inputMode={integer ? 'numeric' : 'decimal'}
      value={draft}
      onFocus={(e) => {
        setFocused(true);
        e.currentTarget.select();
      }}
      onBlur={() => setFocused(false)}
      onChange={(e) => {
        const raw = e.target.value.replace(',', '.');
        if (!/^\d*\.?\d*$/.test(raw)) return;
        setDraft(raw);
        if (raw === '' || raw === '.') return onCommit(null);
        const n = integer ? parseInt(raw, 10) : parseFloat(raw);
        if (isFinite(n)) onCommit(n);
      }}
    />
  );
}
