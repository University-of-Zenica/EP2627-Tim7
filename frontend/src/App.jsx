import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { CartProvider } from './context/CartContext';
import CatalogPage from './pages/CatalogPage';
import CartPage from './pages/CartPage';
import MyOrdersPage from './pages/MyOrdersPage';

function App() {
    return (
        <CartProvider>
            <BrowserRouter>
                <div style={{ padding: 20 }}>
                    <Navbar />
                    <Routes>
                        <Route path="/" element={<CatalogPage />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/my-orders" element={
                            <ProtectedRoute allowedRoles={['CUSTOMER']}><MyOrdersPage /></ProtectedRoute>
                        } />
                        <Route path="/manager/products" element={
                            <ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}><h2>Menadžer panel (članica 3)</h2></ProtectedRoute>
                        } />
                        <Route path="/admin" element={
                            <ProtectedRoute allowedRoles={['ADMIN']}><h2>Admin panel (članica 3)</h2></ProtectedRoute>
                        } />
                        <Route path="/403" element={<h2>403 - Pristup odbijen</h2>} />
                        <Route path="*" element={<h2>Stranica nije pronađena</h2>} />
                    </Routes>
                </div>
            </BrowserRouter>
        </CartProvider>
    );
}

export default App;
