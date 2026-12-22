// Sends one request to the Tuti server and turns every failure into an ApiError.
import { Platform } from "react-native";

const HOSTED = "https://tuti-marketplace.onrender.com";

// The website is served by the server itself, so it uses its own address.
// EXPO_PUBLIC_API_URL points the app to another server (a developer's computer).
export const serverUrl = (process.env.EXPO_PUBLIC_API_URL || (Platform.OS === "web" ? "" : HOSTED)).replace(/\/$/, "");

/** message is "offline", "generic", or a sentence from the server ready to show. */
export class ApiError extends Error {
  constructor(message: string, readonly status = 0) {
    super(message);
  }
}

type Options = { method?: "GET" | "POST" | "PATCH"; body?: unknown; token?: string | null };

export async function request<T>(path: string, { method = "GET", body, token }: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${serverUrl}/api${path}`, {
      method,
      headers: {
        ...(body === undefined ? null : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : null),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("offline");
  }
  const answer = await res.json().catch(() => null);
  if (!res.ok || answer === null) {
    throw new ApiError(typeof answer?.detail === "string" ? answer.detail : "generic", res.status);
  }
  return answer as T;
}
