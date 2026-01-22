import { PublicClientApplication, EventType } from "@azure/msal-browser";

export const msalConfig = {
    auth: {
        clientId: "00000000-0000-0000-0000-000000000000",
        authority: "https://login.microsoftonline.com/common",
        redirectUri: "http://localhost:5173",
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
    }
};

export const loginRequest = {
    scopes: ["User.Read"]
};

export const msalInstance = new PublicClientApplication(msalConfig);

// --- MOCK OVERRIDE ---
let activeAccessToken = sessionStorage.getItem('mock_access_token');
let mockAccounts = JSON.parse(sessionStorage.getItem('mock_accounts') || '[]');

// Check if token is expired on reload
if (activeAccessToken) {
    try {
        const payload = JSON.parse(atob(activeAccessToken.split('.')[1]));
        const isExpired = payload.exp * 1000 < Date.now();
        if (isExpired) {
            console.warn("Session expired on reload. Clearing state.");
            activeAccessToken = null;
            mockAccounts = [];
            sessionStorage.removeItem('mock_access_token');
            sessionStorage.removeItem('mock_accounts');
        }
    } catch (e) {
        console.error("Failed to parse token on reload", e);
    }
}

const listeners = [];

msalInstance.addEventCallback = (callback) => {
    listeners.push(callback);
    return "callback-id";
};
const emitEvent = (eventType, payload) => {
    listeners.forEach(cb => cb({ eventType, payload }));
};

msalInstance.initialize = async () => {
    return Promise.resolve();
};

msalInstance.handleRedirectPromise = async () => {
    return Promise.resolve(null);
};

msalInstance.getAllAccounts = () => {
    return mockAccounts;
};

msalInstance.getActiveAccount = () => {
    return mockAccounts[0] || null;
};

msalInstance.setActiveAccount = (account) => {
    mockAccounts = account ? [account] : [];
    sessionStorage.setItem('mock_accounts', JSON.stringify(mockAccounts));
};

// Helper to extract expiration from JWT
const getTokenExpiration = (token) => {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return new Date(payload.exp * 1000);
    } catch (e) {
        console.error("Failed to parse token expiration", e);
        return new Date(Date.now() + 3600 * 1000);
    }
};

// Mock Login Popup with REAL NETWORK CALL
msalInstance.loginPopup = async () => {
    console.log("Initiating Mock Login via Backend...");

    try {
        // CALL THE BACKEND! Via Proxy
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            throw new Error('Mock login failed');
        }

        const data = await response.json();
        const { token, user } = data;

        // Store for silent acquisition
        activeAccessToken = token;
        sessionStorage.setItem('mock_access_token', token);

        // Construct the MSAL Account Object from backend data
        const account = {
            homeAccountId: "user-123.tenant-123",
            environment: "login.windows.net",
            tenantId: "tenant-123",
            username: "alex@bank360.com",
            localAccountId: "user-123",
            name: user.name || "Alex Banker",
            idTokenClaims: {
                roles: user.roles || ["admin"]
            }
        };

        mockAccounts = [account];
        sessionStorage.setItem('mock_accounts', JSON.stringify(mockAccounts));
        msalInstance.setActiveAccount(account);

        const result = {
            uniqueId: "user-123",
            tenantId: "tenant-123",
            scopes: ["User.Read"],
            account: account,
            idToken: "dummy-id-token",
            accessToken: token, // USE THE REAL JWT FROM BACKEND
            fromCache: false,
            expiresOn: getTokenExpiration(token),
            tokenType: "Bearer",
            correlationId: "uuid"
        };

        emitEvent(EventType.LOGIN_SUCCESS, result);
        emitEvent(EventType.ACCOUNT_ADDED, { account });

        return result;
    } catch (error) {
        console.error("Login failed:", error);
        throw error;
    }
};

msalInstance.logoutPopup = async () => {
    console.log("Initiating Mock Logout...");

    try {
        await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
        console.warn("Logout API call failed", e);
    }

    activeAccessToken = null;
    mockAccounts = [];
    sessionStorage.removeItem('mock_access_token');
    sessionStorage.removeItem('mock_accounts');
    msalInstance.setActiveAccount(null);
    emitEvent(EventType.LOGOUT_SUCCESS, null);
    window.location.reload();
};

msalInstance.acquireTokenSilent = async () => {
    if (activeAccessToken) {
        return {
            accessToken: activeAccessToken,
            account: mockAccounts[0] || {},
            scopes: ["User.Read"],
            expiresOn: getTokenExpiration(activeAccessToken)
        };
    }

    // Fallback if no login happened yet (shouldn't happen in protected routes)
    throw new Error("No active session");
};
