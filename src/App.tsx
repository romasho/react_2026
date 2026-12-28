import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Route, Routes } from 'react-router';
import { ProductDetails } from './components/ProductDetails';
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
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/products/:id" element={<ProductDetails />} />
          </Routes>
        </main>
      </div>
      {isCartOpen && <CartDrawer onClose={closeCart} />}
    </>
  );
}
