import type { AdminProfile, LoginPayload } from "@/types/auth";
import { apiClient } from "./client";

export async function loginAdmin(payload: LoginPayload): Promise<AdminProfile> {
  const data = await apiClient.post<{ admin: AdminProfile }>(
    "/auth/login",
    payload
  );
  return data.admin;
}

export async function fetchCurrentAdmin(): Promise<AdminProfile> {
  const data = await apiClient.get<{ admin: AdminProfile }>("/auth/me", {
    cache: "no-store",
  });
  return data.admin;
}

export async function logoutAdmin(): Promise<void> {
  await apiClient.post<{ message: string }>("/auth/logout");
}

export async function updateAdminProfile(name: string): Promise<{
  admin: AdminProfile;
  message: string;
}> {
  return apiClient.patch<{ admin: AdminProfile; message: string }>(
    "/auth/profile",
    { name }
  );
}

export async function changeAdminPassword(payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<{ message: string; reauthenticationRequired: boolean }> {
  return apiClient.post<{
    message: string;
    reauthenticationRequired: boolean;
  }>("/auth/change-password", payload);
}
