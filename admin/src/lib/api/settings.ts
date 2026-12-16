import { adminEnv } from "@/config/env";
import type {
  AdminCompanySettings,
  PublicCompanyBranding,
  UpdateCompanySettingsPayload,
} from "@/types/settings";
import { ApiClientError, apiClient } from "./client";

export function resolveBackendAssetUrl(pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const backendOrigin = adminEnv.apiBaseUrl.replace(/\/api$/, "");
  return `${backendOrigin}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

export async function fetchPublicCompanyBranding(): Promise<PublicCompanyBranding> {
  const data = await apiClient.get<{ company: PublicCompanyBranding }>(
    "/public/company",
    { cache: "no-store" }
  );
  return data.company;
}

export async function fetchAdminCompanySettings(): Promise<AdminCompanySettings> {
  const data = await apiClient.get<{ settings: AdminCompanySettings }>(
    "/settings/company",
    { cache: "no-store" }
  );
  return data.settings;
}

export async function updateAdminCompanySettings(
  payload: UpdateCompanySettingsPayload
): Promise<{ settings: AdminCompanySettings; message: string }> {
  return apiClient.patch<{ settings: AdminCompanySettings; message: string }>(
    "/settings/company",
    payload
  );
}

export async function uploadCompanyLogoFile(
  file: File
): Promise<{ settings: AdminCompanySettings; message: string }> {
  const formData = new FormData();
  formData.append("logo", file);

  let response: Response;
  try {
    response = await fetch(`${adminEnv.apiBaseUrl}/settings/company/logo`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the courier API server while uploading logo.",
      0,
      "NETWORK_ERROR"
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | {
        success?: boolean;
        data?: { settings: AdminCompanySettings; message: string };
        error?: { message?: string; code?: string; details?: unknown };
      }
    | null;

  if (!response.ok || !payload?.data) {
    throw new ApiClientError(
      payload?.error?.message ?? `Logo upload failed (${response.status}).`,
      response.status,
      payload?.error?.code ?? "UPLOAD_ERROR",
      payload?.error?.details
    );
  }

  return payload.data;
}

export async function deleteCompanyLogoFile(): Promise<{
  settings: AdminCompanySettings;
  message: string;
}> {
  return apiClient.delete<{ settings: AdminCompanySettings; message: string }>(
    "/settings/company/logo"
  );
}
