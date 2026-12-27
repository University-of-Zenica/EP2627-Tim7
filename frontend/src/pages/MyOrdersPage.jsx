import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

export default function MyOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        apiFetch('/api/orders/my-orders').then(setOrders).catch((e) => setError(e.message));
    }, []);

    return (
        <div>
            <h2>Moje narudžbe</h2>
            {error && <p role="alert">{error}</p>}
            {orders.length === 0 && !error && <p>Još nemate narudžbi.</p>}
            {orders.map((o) => (
                <div key={o.id} style={{ border: '1px solid #ccc', borderRadius: 8, padding: 12, marginBottom: 12 }}>
                    <strong>Narudžba #{o.id}</strong> — {o.status} — {new Date(o.createdAt).toLocaleString('bs-BA')}
                    <ul>
                        {o.items.map((i) => (
                            <li key={i.productId}>{i.productName} × {i.quantity} ({Number(i.priceAtPurchase).toFixed(2)} KM)</li>
                        ))}
                    </ul>
                    <p>Ukupno: {Number(o.totalPrice).toFixed(2)} KM, dostava: {o.shippingAddress}</p>
                </div>
            ))}
        </div>
    );
}
