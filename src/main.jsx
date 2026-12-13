import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { CartProvider } from './CartContext';
import Layout from './components/Layout';
import Catalog from './pages/Catalog';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Missing from './components/Missing';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <CartProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Catalog />} />
          <Route path="products/:id" element={<ProductDetails />} />
          <Route path="cart" element={<Cart />} />
          <Route path="*" element={<Missing heading="Page not found" />} />
        </Route>
      </Routes>
    </CartProvider>
  </HashRouter>,
);
