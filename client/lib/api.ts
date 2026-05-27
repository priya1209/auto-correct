import type { CorrectRequest, CorrectResponse } from "@/lib/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://localhost:8000";

interface FetchCorrectionOptions {
  signal?: AbortSignal;
}

export async function fetchCorrection(
  payload: CorrectRequest,
  options: FetchCorrectionOptions = {}
): Promise<CorrectResponse> {
  const response = await fetch(`${API_BASE_URL}/api/correct`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: options.signal,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const message =
      errorBody?.detail ||
      errorBody?.message ||
      `Correction request failed with status ${response.status}`;
    throw new Error(message);
  }

  return (await response.json()) as CorrectResponse;
}
