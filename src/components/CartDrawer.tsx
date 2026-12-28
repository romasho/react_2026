import { cartDialogId, supportsDialogCommands } from './cartDialog';
import { CartContents } from './CartContents';

interface CartDrawerProps {
  onClose: () => void;
}

export function CartDrawer({ onClose }: CartDrawerProps) {
  return (
    <dialog
      id={cartDialogId}
      open={!supportsDialogCommands}
      aria-modal="true"
      aria-labelledby="cart-title"
      className="cart-drawer"
      onClose={onClose}
      onKeyDown={(event) => {
        if (!supportsDialogCommands && event.key === 'Escape') onClose();
      }}
    >
      <div className="cart-heading">
        <h2 id="cart-title">Your cart</h2>
        <button
          type="button"
          aria-label="Close cart"
          autoFocus={!supportsDialogCommands}
          onClick={supportsDialogCommands ? undefined : onClose}
          {...{ commandfor: cartDialogId, command: 'close' }}
        >
          ×
        </button>
      </div>
      <CartContents />
    </dialog>
  );
}
