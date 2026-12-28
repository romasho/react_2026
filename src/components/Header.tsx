import { CartButton } from './CartButton';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  onOpenCart: () => void;
}

export function Header({ onOpenCart }: HeaderProps) {
  return (
    <header className="shop-header">
      <h1>Mini-shop</h1>
      <div className="header-actions">
        <ThemeToggle />
        <CartButton onClick={onOpenCart} />
      </div>
    </header>
  );
}
