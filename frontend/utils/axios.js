import axios from "axios";

const DEFAULT_PROD_SERVER_URL = "https://backend-production-756140fb.up.railway.app";

const serverUrl = (
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD ? DEFAULT_PROD_SERVER_URL : "")
).trim();

const api = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => {
    const contentType = response?.headers?.["content-type"] || "";
    const isHtmlString =
      typeof response?.data === "string" &&
      (contentType.includes("text/html") ||
        response.data.trim().toLowerCase().startsWith("<!doctype") ||
        response.data.trim().toLowerCase().startsWith("<html"));

    if (isHtmlString) {
      return Promise.reject(
        new Error(
          serverUrl
            ? "Backend returned HTML instead of JSON. Check VITE_SERVER_URL."
            : "Backend URL (VITE_SERVER_URL) is not configured."
        )
      );
    }

    return response;
  },
  (error) => Promise.reject(error)
);

export default api;
