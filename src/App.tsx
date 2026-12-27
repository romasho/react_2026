import { useState } from 'react';
import { flushSync } from 'react-dom';
import { supportsDialogCommands } from './components/cartDialog';
import { Header } from './components/Header';
import { ProductList } from './components/ProductList';
import { CartDrawer } from './components/CartDrawer';
import './App.css';

export function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  function openCart() {
    // The browser resolves the command target immediately after the click handler.
    flushSync(() => setIsCartOpen(true));
  }

  function closeCart() {
    setIsCartOpen(false);
  }

  return (
    <>
      <div inert={isCartOpen && !supportsDialogCommands}>
        <Header onOpenCart={openCart} />
        <main>
          <ProductList />
        </main>
      </div>
      {isCartOpen && <CartDrawer onClose={closeCart} />}
    </>
  );
}
