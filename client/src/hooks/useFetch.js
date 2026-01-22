import { useState, useEffect, useRef, useCallback } from 'react';
import { useMsal } from "@azure/msal-react";

export const useFetch = (url, options = {}, immediate = true) => {
    const { instance, accounts } = useMsal();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(immediate);
    const [error, setError] = useState(null);
    const abortControllerRef = useRef(null);

    const fetchData = useCallback(async (overrideOptions = {}) => {
        // Cancel previous request
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        setLoading(true);
        setError(null);

        try {
            // Get Token (Silent)
            // In mock mode, this returns our dummy object immediately
            const tokenRes = await instance.acquireTokenSilent({
                scopes: ["User.Read"],
                account: accounts[0] || instance.getActiveAccount()
            }).catch(async () => {
                // If silent fails, mock return (or throw)
                return { accessToken: "fallback-token-for-dev" };
            });

            const headers = {
                'Content-Type': 'application/json',
                ...options.headers,
                ...overrideOptions.headers,
                'Authorization': `Bearer ${tokenRes.accessToken}`
            };

            const baseURL = 'http://localhost:3001'; // Hardcoded for dev
            const fullURL = url.startsWith('http') ? url : `${baseURL}${url}`;
            console.log(`[useFetch] URL: ${fullURL}`);

            const res = await fetch(fullURL, {
                ...options,
                ...overrideOptions,
                headers,
                signal
            });

            if (!res.ok) {
                if (res.status === 401) {
                    console.warn("[useFetch] Unauthorized access detected. Session likely expired.");
                    instance.logoutPopup();
                    return;
                }
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || `Error ${res.status}: ${res.statusText}`);
            }

            const json = await res.json();
            setData(json);
            return json;
        } catch (err) {
            if (err.name !== 'AbortError') {
                setError(err.message);
                console.error("Fetch error:", err);
            }
        } finally {
            if (!signal.aborted) {
                setLoading(false);
            }
        }
    }, [url, instance, accounts]);

    useEffect(() => {
        if (immediate) {
            fetchData();
        }
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [fetchData, immediate]);

    return { data, loading, error, refetch: fetchData };
};
