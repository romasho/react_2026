import { useState } from 'react';
import { MAX_QUANTITY } from '../constants/cart';

interface QuantityControlProps {
  quantity: number;
  onChange: (quantity: number) => void;
}

export function QuantityControl({ quantity, onChange }: QuantityControlProps) {
  const [draft, setDraft] = useState<{ base: number; value: string } | null>(null);

  if (draft && draft.base !== quantity) setDraft(null);

  function commitDraft() {
    if (!draft) return;
    setDraft(null);
    if (!/^-?\d+$/u.test(draft.value)) return;

    const next = Math.min(Math.max(0, Number(draft.value)), MAX_QUANTITY);
    if (next !== quantity) onChange(next);
  }

  return (
    <div>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={quantity <= 0}
        onClick={() => onChange(quantity - 1)}
      >
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label="Quantity"
        value={draft?.value ?? String(quantity)}
        onChange={(event) => setDraft({ base: quantity, value: event.target.value })}
        onBlur={commitDraft}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commitDraft();
          }
        }}
      />
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={quantity >= MAX_QUANTITY}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </button>
    </div>
  );
}
