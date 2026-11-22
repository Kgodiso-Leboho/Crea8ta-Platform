const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

export const apiClient = async <T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> => {
  const token = localStorage.getItem("token");
  const { body, ...requestOptions } = options;

  const config: RequestInit = {
    ...requestOptions,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...(body !== undefined
      ? {
          body:
            typeof body === "string"
              ? body
              : JSON.stringify(body),
        }
      : {}),
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (response.status === 401) {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth:unauthorized"));
    throw new Error("Session expired");
  }

  const resData = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage =
      resData.error ||
      resData.errors?.[0]?.message ||
      resData.message ||
      "Request failed";
    throw new Error(errorMessage);
  }

  return (resData.data !== undefined ? resData.data : resData) as T;
};