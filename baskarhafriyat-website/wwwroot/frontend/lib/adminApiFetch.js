// Centralized fetch helper for admin pages.
// - Uses localStorage tokens with Authorization header
// - Auto-refreshes on 401 once, then retries the original request

function getAccessToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("bh_access_token");
}

function getRefreshToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("bh_refresh_token");
}

function setTokens(accessToken, refreshToken) {
  if (typeof window === "undefined") return;
  if (accessToken) {
    localStorage.setItem("bh_access_token", accessToken);
  }
  if (refreshToken) {
    localStorage.setItem("bh_refresh_token", refreshToken);
  }
}

function clearTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("bh_access_token");
  localStorage.removeItem("bh_refresh_token");
}

async function tryRefresh() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return false;
  }

  try {
    const res = await fetch("/api/auth/refresh-token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (res.ok) {
      const data = await res.json();
      // Backend PascalCase döndürebilir
      const accessToken = data.accessToken || data.AccessToken;
      const refreshTokenNew = data.refreshToken || data.RefreshToken;
      setTokens(accessToken, refreshTokenNew);
      return true;
    }
  } catch {
    // ignore
  }

  clearTokens();
  return false;
}

export async function apiFetch(
  url,
  options = {},
  _internal = { retried: false }
) {
  const accessToken = getAccessToken();

  // Debug log
  console.log("[apiFetch] URL:", url);
  console.log("[apiFetch] Token exists:", !!accessToken);
  if (accessToken) {
    console.log(
      "[apiFetch] Token preview:",
      accessToken.substring(0, 50) + "..."
    );
  }

  const headers = new Headers(options.headers || {});
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  // credentials: "include" kaldırıldı - sadece Authorization header kullanılacak
  const { credentials, ...restOptions } = options;
  const mergedOptions = {
    ...restOptions,
    headers,
  };

  console.log("[apiFetch] Headers:", Object.fromEntries(headers.entries()));

  const response = await fetch(url, mergedOptions);
  console.log("[apiFetch] Response status:", response.status);

  // Log 401 error details
  if (response.status === 401) {
    try {
      const clonedResponse = response.clone();
      const errorBody = await clonedResponse.json();
      console.log("[apiFetch] 401 Error details:", errorBody);
    } catch (e) {
      console.log("[apiFetch] Could not parse 401 error body");
    }
  }

  if (response.status !== 401 || _internal.retried) {
    return response;
  }

  const refreshed = await tryRefresh();
  if (!refreshed) {
    // Redirect to login if refresh failed
    if (typeof window !== "undefined") {
      window.location.href = "/admin/login";
    }
    return response;
  }

  return apiFetch(url, options, { retried: true });
}

export { clearTokens, getAccessToken };
