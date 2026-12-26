import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { AuthButtons } from './AuthButtons';

export const Navbar = () => {
    const { isAuthenticated, hasRole } = useAuth();
    const { items } = useCart();

    return (
        <nav style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/">Katalog</Link>
            {(!isAuthenticated || hasRole('CUSTOMER')) && <Link to="/cart">Korpa ({items.length})</Link>}
            {hasRole('CUSTOMER') && <Link to="/my-orders">Moje narudžbe</Link>}
            {(hasRole('MANAGER') || hasRole('ADMIN')) && <Link to="/manager/products">Upravljanje</Link>}
            {hasRole('ADMIN') && <Link to="/admin">Admin panel</Link>}
            <div style={{ marginLeft: 'auto' }}>
                <AuthButtons />
            </div>
        </nav>
    );
};
