
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { supabase } from "../supabaseClient";

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const userIdRef = useRef(null);

    useEffect(() => {
        // Supabase re-emits SIGNED_IN / TOKEN_REFRESHED on token refresh and tab focus.
        // Only a change of user may reset loading, otherwise protected pages unmount mid-edit.
        const applySession = (session) => {
            const newUser = session?.user ?? null;
            const newId = newUser?.id ?? null;
            if (newId === userIdRef.current) {
                if (newUser) setUser((prev) => (prev?.id === newId ? prev : newUser));
                return;
            }
            userIdRef.current = newId;
            setUser(newUser);
            if (newUser) {
                checkAdmin(newUser.id);
            } else {
                setIsAdmin(false);
                setLoading(false);
            }
        };

        supabase.auth.getSession()
            .then(({ data: { session } }) => {
                if (!session) setLoading(false);
                applySession(session);
            })
            .catch((error) => {
                console.error("Auth initialization error:", error);
                setLoading(false);
            });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            applySession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    const checkAdmin = async (userId) => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', userId)
                .single();

            if (data && data.role === 'admin') {
                setIsAdmin(true);
            } else {
                setIsAdmin(false);
            }
        } catch (error) {
            console.error("Error checking admin status:", error);
            setIsAdmin(false);
        } finally {
            setLoading(false);
        }
    };

    const loginWithEmail = async (email, password) => {
        try {
            const result = await supabase.auth.signInWithPassword({ email, password });
            if (result.data?.user) {
                await checkAdmin(result.data.user.id);
            }
            return result;
        } catch (err) {
            // "Failed to fetch" / net::ERR_FAILED usually means network/CORS/project paused
            const msg = err?.message || String(err);
            const isNetworkError = msg.includes('fetch') || msg.includes('Failed to fetch') || msg.includes('NetworkError');
            return {
                data: { user: null },
                error: isNetworkError
                    ? {
                        message: 'Unable to reach the server. Check your internet connection, try disabling VPN/ad blockers, or verify your Supabase project is active in the dashboard.',
                    }
                    : { message: msg },
            };
        }
    };

    const signupWithEmail = async (email, password, fullName) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        });
        return { data, error };
    };

    const loginWithGoogle = async (redirectTo) => {
        return supabase.auth.signInWithOAuth({
            provider: "google",
            options: redirectTo ? { redirectTo } : undefined,
        });
    };

    const logout = async () => {
        return supabase.auth.signOut();
    };

    const value = {
        user,
        isAdmin,
        loading,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        logout,
        refreshAdmin: () => user && checkAdmin(user.id),
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
