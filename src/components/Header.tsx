import { CartButton } from './CartButton';

interface HeaderProps {
  onOpenCart: () => void;
}

export function Header({ onOpenCart }: HeaderProps) {
  return (
    <header className="shop-header">
      <h1>Mini-shop</h1>
      <CartButton onClick={onOpenCart} />
    </header>
  );
}
