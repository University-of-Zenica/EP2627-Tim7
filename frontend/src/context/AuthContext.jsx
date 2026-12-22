import React, { createContext, useContext, useEffect, useState } from 'react';
import keycloak, {
    initKeycloak,
    getUserInfo,
    getToken,
    login,
    register,
    logout,
    updateToken,
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [initialized, setInitialized] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);

    useEffect(() => {
        keycloak.onTokenExpired = () => {
            keycloak
                .updateToken(30)
                .then((refreshed) => {
                    if (refreshed) {
                        console.log('Token automatski osvježen preko onTokenExpired.');
                        setToken(getToken());
                        setUser(getUserInfo());
                    }
                })
                .catch(() => {
                    console.warn('Refresh token je istekao, potrebna ponovna prijava.');
                    keycloak.logout();
                });
        };

        initKeycloak((authenticated) => {
            setIsAuthenticated(authenticated);
            if (authenticated) {
                setUser(getUserInfo());
                setToken(getToken());
            }
            setInitialized(true);
        });

        const interval = setInterval(() => {
            if (getToken()) {
                updateToken(() => {
                    setToken(getToken());
                    setUser(getUserInfo());
                });
            }
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    const hasRole = (role) => user?.roles?.includes(role) ?? false;

    if (!initialized) {
        return <div>Učitavanje autentifikacije...</div>;
    }

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                user,
                token,
                login,
                register,
                logout,
                hasRole,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);