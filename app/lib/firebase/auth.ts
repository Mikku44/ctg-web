import {
    onAuthStateChanged, signInWithEmailAndPassword, signOut,
    setPersistence, browserLocalPersistence, browserSessionPersistence
} from "firebase/auth";
import { auth } from "./config";
import { useEffect } from "react";
import { redirect, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function setSessionExpiry() {
    const expiry = Date.now() + ONE_DAY_MS;
    localStorage.setItem('admin_session_expiry', String(expiry));
    document.cookie = `admin_session=1; Max-Age=86400; Path=/; SameSite=Lax`;
}

function clearSessionExpiry() {
    localStorage.removeItem('admin_session_expiry');
    document.cookie = `admin_session=; Max-Age=0; Path=/`;
}

function isSessionExpired() {
    const v = localStorage.getItem('admin_session_expiry');
    if (!v) return false;
    return Date.now() > Number(v);
}

export async function loginWithEmail({ email, password, rememberMe }: { email: string; password: string; rememberMe: boolean }) {
    try {
        await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
        const result = await signInWithEmailAndPassword(auth, email, password);
        setSessionExpiry();
        return { user: result.user };
    } catch (error: any) {
        return { errorCode: error.code, errorMessage: error.message };
    }
}


export function signOutFromAdmin() {
    clearSessionExpiry();
    signOut(auth).then(() => {
        toast("Signed out successfully");
        redirect("/admin/login");
    }).catch((error) => {
        toast(`Sign out failed: ${error.message}`);
    });
}


export function useAuthListener() {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if (isSessionExpired()) {
            clearSessionExpiry();
            signOut(auth);
            if (location.pathname !== "/admin/login") navigate("/admin/login", { replace: true });
            return;
        }
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                if (isSessionExpired()) {
                    clearSessionExpiry();
                    signOut(auth);
                    navigate("/admin/login", { replace: true });
                    return;
                }
                if (!localStorage.getItem('admin_session_expiry')) setSessionExpiry();
                if (location.pathname === "/admin/login") {
                    navigate("/admin", { replace: true });
                }
            } else {
                clearSessionExpiry();
                if (location.pathname.startsWith("/admin") && location.pathname !== "/admin/login") {
                    navigate("/admin/login", { replace: true });
                }
            }
        });

        return () => unsubscribe();
    }, [location.pathname]);
}