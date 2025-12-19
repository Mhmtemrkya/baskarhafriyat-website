import { MongoClient } from "mongodb";
import { v4 as uuidv4 } from "uuid";
import { NextResponse } from "next/server";

function getBackendBaseUrl() {
  const base = (process.env.BACKEND_URL || "http://localhost:5219").replace(
    /\/$/,
    ""
  );
  return base;
}

function getCookieOptions(requestUrl, expiresAt) {
  const url = new URL(requestUrl);
  const secure = url.protocol === "https:";

  const options = {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
  };

  if (expiresAt) {
    const date = new Date(expiresAt);
    if (!Number.isNaN(date.getTime())) {
      options.expires = date;
    }
  }

  return options;
}

function getCookieValueFromRequest(request, cookieName) {
  // Works for both NextRequest and standard Request.
  try {
    const direct = request.cookies?.get?.(cookieName)?.value;
    if (direct) return direct;
  } catch {
    // ignore
  }

  const cookieHeader = request.headers.get("cookie") || "";
  if (!cookieHeader) return null;

  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === cookieName) {
      return rest.join("=") || "";
    }
  }
  return null;
}

async function fetchBackend(request, route) {
  const url = `${getBackendBaseUrl()}/api${route}`;
  const headers = new Headers(request.headers);

  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");

  headers.set("x-forwarded-proto", "https");
  const host = request.headers.get("host");
  if (host) {
    headers.set("x-forwarded-host", host);
  }

  const method = request.method;
  const body =
    method === "GET" || method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  return fetch(url, {
    method,
    headers,
    body,
    redirect: "manual",
  });
}

async function proxyToBackend(request, route) {
  const url = `${getBackendBaseUrl()}/api${route}`;

  const headers = new Headers(request.headers);
  // Ensure backend sees correct content type; also drop hop-by-hop headers if present.
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");

  headers.set("x-forwarded-proto", "https");
  const host = request.headers.get("host");
  if (host) {
    headers.set("x-forwarded-host", host);
  }

  const method = request.method;
  const body =
    method === "GET" || method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  const backendResponse = await fetch(url, {
    method,
    headers,
    body,
    redirect: "manual",
  });

  const responseHeaders = new Headers();

  // Copy headers except ones Next will manage.
  backendResponse.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower === "content-encoding") return;
    if (lower === "transfer-encoding") return;
    if (lower === "connection") return;

    // set-cookie needs special handling to preserve multiples
    if (lower === "set-cookie") return;
    responseHeaders.set(key, value);
  });

  // Forward all Set-Cookie headers (important for login)
  const setCookie = backendResponse.headers.getSetCookie?.();
  if (Array.isArray(setCookie)) {
    for (const cookie of setCookie) {
      responseHeaders.append("set-cookie", cookie);
    }
  } else {
    const single = backendResponse.headers.get("set-cookie");
    if (single) {
      responseHeaders.append("set-cookie", single);
    }
  }

  const buffer = await backendResponse.arrayBuffer();
  return new NextResponse(buffer, {
    status: backendResponse.status,
    headers: responseHeaders,
  });
}

// MongoDB connection
let client;
let db;

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL);
    await client.connect();
    db = client.db(process.env.DB_NAME);
  }
  return db;
}

// Helper function to handle CORS
function handleCORS(response) {
  response.headers.set(
    "Access-Control-Allow-Origin",
    process.env.CORS_ORIGINS || "*"
  );
  response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
  response.headers.set("Access-Control-Allow-Credentials", "true");
  return response;
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }));
}

// Route handler function
async function handleRoute(request, { params }) {
  const { path = [] } = params;
  const route = `/${path.join("/")}`;
  const method = request.method;

  try {
    // Auth endpoints: set/delete HttpOnly cookies at the Next.js layer
    // so login never depends on proxy-forwarding Set-Cookie.
    if (route === "/auth/login" && method === "POST") {
      const backendResponse = await fetchBackend(request, route);
      const text = await backendResponse.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = null;
      }

      const response = NextResponse.json(data, {
        status: backendResponse.status,
      });

      response.headers.set("Cache-Control", "no-store");

      if (backendResponse.ok && data) {
        const accessToken = data.accessToken ?? data.AccessToken;
        const refreshToken = data.refreshToken ?? data.RefreshToken;
        const accessExpiresAt =
          data.accessTokenExpiresAt ?? data.AccessTokenExpiresAt;
        const refreshExpiresAt =
          data.refreshTokenExpiresAt ?? data.RefreshTokenExpiresAt;

        if (accessToken) {
          response.cookies.set(
            "bh_admin_access_token",
            accessToken,
            getCookieOptions(request.url, accessExpiresAt)
          );
        }
        if (refreshToken) {
          response.cookies.set(
            "bh_admin_refresh_token",
            refreshToken,
            getCookieOptions(request.url, refreshExpiresAt)
          );
        }
      }

      return handleCORS(response);
    }

    if (route === "/auth/refresh-token" && method === "POST") {
      // Frontend cannot read HttpOnly refresh cookie; proxy injects it into body.
      const refreshTokenCookie = getCookieValueFromRequest(
        request,
        "bh_admin_refresh_token"
      );

      const backendUrl = `${getBackendBaseUrl()}/api${route}`;
      const headers = new Headers({
        "Content-Type": "application/json",
      });
      headers.set("x-forwarded-proto", "https");
      const host = request.headers.get("host");
      if (host) {
        headers.set("x-forwarded-host", host);
      }

      const backendResponse = await fetch(backendUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({ refreshToken: refreshTokenCookie || "" }),
        redirect: "manual",
      });
      const text = await backendResponse.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = null;
      }

      const response = NextResponse.json(data, {
        status: backendResponse.status,
      });

      response.headers.set("Cache-Control", "no-store");

      if (backendResponse.ok && data) {
        const accessToken = data.accessToken ?? data.AccessToken;
        const refreshToken = data.refreshToken ?? data.RefreshToken;
        const accessExpiresAt =
          data.accessTokenExpiresAt ?? data.AccessTokenExpiresAt;
        const refreshExpiresAt =
          data.refreshTokenExpiresAt ?? data.RefreshTokenExpiresAt;

        if (accessToken) {
          response.cookies.set(
            "bh_admin_access_token",
            accessToken,
            getCookieOptions(request.url, accessExpiresAt)
          );
        }
        if (refreshToken) {
          response.cookies.set(
            "bh_admin_refresh_token",
            refreshToken,
            getCookieOptions(request.url, refreshExpiresAt)
          );
        }
      }

      return handleCORS(response);
    }

    if (route === "/auth/logout" && method === "POST") {
      const backendResponse = await fetchBackend(request, route);
      const response = new NextResponse(await backendResponse.arrayBuffer(), {
        status: backendResponse.status,
        headers: backendResponse.headers,
      });

      response.cookies.delete("bh_admin_access_token");
      response.cookies.delete("bh_admin_refresh_token");
      return handleCORS(response);
    }

    // First: proxy anything that isn't handled locally.
    // This makes /api/auth/*, /api/dashboard/*, etc. hit the ASP.NET backend.
    // We keep the local Mongo endpoints (like /api/status) below.
    if (
      route.startsWith("/auth/") ||
      route === "/auth" ||
      route.startsWith("/homepage/") ||
      route === "/homepage" ||
      route.startsWith("/dashboard/") ||
      route === "/dashboard" ||
      route.startsWith("/notifications/") ||
      route === "/notifications" ||
      route.startsWith("/settings/") ||
      route === "/settings" ||
      route.startsWith("/health/") ||
      route === "/health" ||
      route.startsWith("/media/") ||
      route === "/media"
    ) {
      const proxied = await proxyToBackend(request, route);
      return handleCORS(proxied);
    }

    const db = await connectToMongo();

    // Root endpoint - GET /api/root (since /api/ is not accessible with catch-all)
    if (route === "/root" && method === "GET") {
      return handleCORS(NextResponse.json({ message: "Hello World" }));
    }
    // Root endpoint - GET /api/root (since /api/ is not accessible with catch-all)
    if (route === "/" && method === "GET") {
      return handleCORS(NextResponse.json({ message: "Hello World" }));
    }

    // Status endpoints - POST /api/status
    if (route === "/status" && method === "POST") {
      const body = await request.json();

      if (!body.client_name) {
        return handleCORS(
          NextResponse.json(
            { error: "client_name is required" },
            { status: 400 }
          )
        );
      }

      const statusObj = {
        id: uuidv4(),
        client_name: body.client_name,
        timestamp: new Date(),
      };

      await db.collection("status_checks").insertOne(statusObj);
      return handleCORS(NextResponse.json(statusObj));
    }

    // Status endpoints - GET /api/status
    if (route === "/status" && method === "GET") {
      const statusChecks = await db
        .collection("status_checks")
        .find({})
        .limit(1000)
        .toArray();

      // Remove MongoDB's _id field from response
      const cleanedStatusChecks = statusChecks.map(({ _id, ...rest }) => rest);

      return handleCORS(NextResponse.json(cleanedStatusChecks));
    }

    // Route not found
    // Fallback: proxy any other /api/* route to backend
    // (useful if new backend routes are added later)
    const proxied = await proxyToBackend(request, route);
    return handleCORS(proxied);
  } catch (error) {
    console.error("API Error:", error);
    return handleCORS(
      NextResponse.json({ error: "Internal server error" }, { status: 500 })
    );
  }
}

// Export all HTTP methods
export const GET = handleRoute;
export const POST = handleRoute;
export const PUT = handleRoute;
export const DELETE = handleRoute;
export const PATCH = handleRoute;
