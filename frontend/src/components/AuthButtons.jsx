import React from 'react';
import { useAuth } from '../context/AuthContext';

export const AuthButtons = () => {
    const { isAuthenticated, user, login, register, logout } = useAuth();

    if (isAuthenticated && user) {
        return (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span>
                    <strong>{user.name}</strong> ({user.email}) — uloge:{' '}
                    {user.roles.join(', ')}
                </span>
                <button onClick={() => logout()}>Odjavi se</button>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => { console.log('login klik'); login(); }}>
                Prijavi se
            </button>
            <button onClick={() => { console.log('register klik'); register(); }}>
                Registruj se
            </button>
        </div>
    );
};