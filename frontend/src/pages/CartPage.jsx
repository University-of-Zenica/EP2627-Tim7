import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { apiFetch } from '../services/api';

export default function CartPage() {
    const { items, setQuantity, remove, clear } = useCart();
    const { isAuthenticated, login } = useAuth();
    const [address, setAddress] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const navigate = useNavigate();

    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = async () => {
        if (!isAuthenticated) return login();
        if (!address.trim()) return setError('Unesite adresu dostave.');
        setSending(true);
        try {
            await apiFetch('/api/orders', {
                method: 'POST',
                body: JSON.stringify({
                    shippingAddress: address,
                    items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
                }),
            });
            clear();
            navigate('/my-orders');
        } catch (e) {
            setError(e.message);
            setSending(false);
        }
    };

    if (items.length === 0) return <p>Korpa je prazna.</p>;

    return (
        <div>
            <h2>Korpa</h2>
            {items.map((i) => (
                <div key={i.id}>
                    {i.name} — {Number(i.price).toFixed(2)} KM ×{' '}
                    <input type="number" min="1" max={i.stock} value={i.quantity}
                           onChange={(e) => setQuantity(i.id, Number(e.target.value))} />
                    <button onClick={() => remove(i.id)}>Ukloni</button>
                </div>
            ))}
            <p><strong>Ukupno: {total.toFixed(2)} KM</strong></p>
            {isAuthenticated && (
                <input placeholder="Adresa dostave" value={address} onChange={(e) => setAddress(e.target.value)} />
            )}
            <button onClick={order} disabled={sending}>Naruči</button>
            {error && <p role="alert">{error}</p>}
        </div>
    );
}
