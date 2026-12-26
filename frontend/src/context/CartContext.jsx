import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(items));
    }, [items]);

    const add = (product) =>
        setItems((prev) => {
            const found = prev.find((i) => i.id === product.id);
            if (!found) return [...prev, { ...product, quantity: 1 }];
            return prev.map((i) =>
                i.id === product.id ? { ...i, quantity: Math.min(i.quantity + 1, product.stock) } : i
            );
        });

    const setQuantity = (id, quantity) =>
        setItems((prev) =>
            prev.map((i) =>
                i.id === id ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) } : i
            )
        );

    const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
    const clear = () => setItems([]);

    return (
        <CartContext.Provider value={{ items, add, setQuantity, remove, clear }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
