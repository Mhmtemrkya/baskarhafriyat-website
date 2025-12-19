"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      // Verify token with backend.
      // Auth cookies are HttpOnly, so we must NOT rely on document.cookie.
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
          setIsAuthenticated(true);
          return;
        }

        // If access token is missing/expired, try refreshing once.
        if (res.status === 401) {
          const refresh = await fetch("/api/auth/refresh-token", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            cache: "no-store",
            body: JSON.stringify({}),
          });

          if (refresh.ok) {
            const retry = await fetch("/api/auth/me", {
              credentials: "include",
              cache: "no-store",
            });

            if (retry.ok) {
              const userData = await retry.json();
              setUser(userData);
              setIsAuthenticated(true);
              return;
            }
          }
        }

        router.replace("/admin/login");
      } catch (error) {
        console.error("Auth check failed:", error);
        router.replace("/admin/login");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  return { isAuthenticated, isLoading, user };
}
