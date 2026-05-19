import axios, { AxiosHeaders } from "axios";

const API_BASE_URL = "http://localhost:8000/api/v1/";

function readCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const cookies = document.cookie ? document.cookie.split("; ") : [];
  const match = cookies.find((cookie) => cookie.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  const storageKeys = ["accessToken", "jwt", "token", "authToken"];
  for (const key of storageKeys) {
    const value = window.localStorage.getItem(key);
    if (value) {
      return value;
    }
  }

  const cookieKeys = ["accessToken", "jwt", "token", "authToken"];
  for (const key of cookieKeys) {
    const value = readCookie(key);
    if (value) {
      return value;
    }
  }

  return null;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set("Authorization", `Bearer ${token}`);
    config.headers = headers;
  }

  return config;
});
