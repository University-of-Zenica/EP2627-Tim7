import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { useCart } from '../context/CartContext';

export default function CatalogPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filters, setFilters] = useState({ name: '', categoryId: '', minPrice: '', maxPrice: '' });
    const [error, setError] = useState('');
    const { add } = useCart();

    useEffect(() => {
        apiFetch('/api/categories').then(setCategories).catch((e) => setError(e.message));
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v !== ''));
        apiFetch(`/api/products?${params}`)
            .then((data) => { setProducts(data); setError(''); })
            .catch((e) => setError(e.message));
    }, [filters]);

    const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

    return (
        <div>
            <h2>Katalog</h2>
            <input name="name" placeholder="Pretraga po nazivu" value={filters.name} onChange={change} />
            <select name="categoryId" value={filters.categoryId} onChange={change}>
                <option value="">Sve kategorije</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input name="minPrice" type="number" placeholder="Cijena od" value={filters.minPrice} onChange={change} />
            <input name="maxPrice" type="number" placeholder="Cijena do" value={filters.maxPrice} onChange={change} />
            {error && <p role="alert">{error}</p>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 16 }}>
                {products.map((p) => (
                    <div key={p.id} style={{ border: '1px solid #ccc', borderRadius: 8, padding: 12 }}>
                        {p.imageUrl && <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: 150, objectFit: 'cover' }} />}
                        <h3>{p.name}</h3>
                        <p>{Number(p.price).toFixed(2)} KM</p>
                        <p>{p.stock > 0 ? `Na zalihi: ${p.stock}` : 'Nema na zalihi'}</p>
                        <button disabled={p.stock < 1} onClick={() => add(p)}>Dodaj u korpu</button>
                    </div>
                ))}
            </div>
        </div>
    );
}
