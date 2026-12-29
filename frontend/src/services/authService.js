import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
    url: 'http://localhost:8081', // bilo je 8080
    realm: 'webshop',
    clientId: 'webshop-client',
});

let initPromise = null;

export const initKeycloak = (onAuthenticatedCallback) => {
    if (!initPromise) {
        initPromise = keycloak.init({
            onLoad: 'check-sso',
            pkceMethod: 'S256',
            checkLoginIframe: false,
        });
    }

    initPromise
        .then((authenticated) => {
            onAuthenticatedCallback(authenticated);
        })
        .catch((err) => {
            console.error('Greška pri inicijalizaciji Keycloaka:', err);
            onAuthenticatedCallback(false);
        });
};

export const login = () => keycloak.login();
export const register = () => keycloak.register();
export const logout = () =>
    keycloak.logout({ redirectUri: window.location.origin });

export const getToken = () => keycloak.token;
export const isLoggedIn = () => !!keycloak.token;

export const updateToken = (successCallback) =>
    keycloak
        .updateToken(30)
        .then(successCallback)
        .catch(() => {
            console.warn('Token nije mogao biti osvježen, preusmjeravam na prijavu.');
            login();
        });

export const getUserInfo = () => {
    if (!keycloak.tokenParsed) return null;
    return {
        id: keycloak.tokenParsed.sub,
        name: keycloak.tokenParsed.name || keycloak.tokenParsed.preferred_username,
        email: keycloak.tokenParsed.email,
        roles: keycloak.tokenParsed.realm_access?.roles || [],
    };
};

/**
 * Osvježava token ako ističe za manje od minValidity sekundi (default 30s).
 */
export const refreshToken = async (minValidity = 30) => {
    try {
        if (!keycloak.authenticated) {
            return null;
        }
        const refreshed = await keycloak.updateToken(minValidity);
        if (refreshed) {
            console.log('Keycloak token je uspješno osvježen.');
        }
        return keycloak.token;
    } catch (error) {
        console.error('Neuspješno osvježavanje tokena:', error);
        // Ako je istekao i refresh token, odjavi korisnika ili ga pošalji na login
        keycloak.login();
        return null;
    }
};

export default keycloak;