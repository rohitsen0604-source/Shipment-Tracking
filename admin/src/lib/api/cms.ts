import { adminEnv } from "@/config/env";
import type {
  AdminCmsBundle,
  CourierServiceDto,
  FaqCategory,
  ServiceIconName,
  WebsiteContentDto,
  WebsiteFaqDto,
  WebsitePostDto,
} from "@/types/cms";
import { apiClient } from "./client";

export function resolveAdminServiceImageUrl(
  imageUrl: string | null | undefined
): string | null {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  if (imageUrl.startsWith("/api/")) {
    const backendOrigin = adminEnv.apiBaseUrl.replace(/\/api$/, "");
    return `${backendOrigin}${imageUrl}`;
  }
  if (imageUrl.startsWith("/images/")) {
    const customerOrigin = (
      process.env.NEXT_PUBLIC_CUSTOMER_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");
    return `${customerOrigin}${imageUrl}`;
  }
  return imageUrl;
}

export async function fetchAdminCmsBundle(): Promise<AdminCmsBundle> {
  return apiClient.get<AdminCmsBundle>("/cms", { cache: "no-store" });
}

export async function updateAdminWebsiteContent(
  payload: Partial<Omit<WebsiteContentDto, "id" | "createdAt" | "updatedAt">>
): Promise<{ content: WebsiteContentDto; message: string }> {
  return apiClient.patch<{ content: WebsiteContentDto; message: string }>(
    "/cms/content",
    payload
  );
}

export interface CourierServicePayload {
  title: string;
  slug?: string;
  badge: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  estimatedTransit?: string | null;
  imageUrl?: string | null;
  icon: ServiceIconName;
  sortOrder: number;
  isActive: boolean;
}

export async function uploadAdminCourierServiceImage(
  id: string,
  file: File
): Promise<{ service: CourierServiceDto; message: string }> {
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch(
    `${adminEnv.apiBaseUrl}/cms/services/${encodeURIComponent(id)}/image`,
    {
      method: "POST",
      body: formData,
      credentials: "include",
    }
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error?.message ?? "Failed to upload service image.");
  }
  return json.data as { service: CourierServiceDto; message: string };
}

export async function uploadAdminWhyChooseImage(
  index: number,
  file: File
): Promise<{ content: WebsiteContentDto; imageUrl: string; message: string }> {
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch(
    `${adminEnv.apiBaseUrl}/cms/why-us/${index}/image`,
    {
      method: "POST",
      body: formData,
      credentials: "include",
    }
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error?.message ?? "Failed to upload feature image.");
  }
  return json.data as {
    content: WebsiteContentDto;
    imageUrl: string;
    message: string;
  };
}

export async function createAdminCourierService(
  payload: CourierServicePayload
): Promise<{ service: CourierServiceDto; message: string }> {
  return apiClient.post<{ service: CourierServiceDto; message: string }>(
    "/cms/services",
    payload
  );
}

export async function updateAdminCourierService(
  id: string,
  payload: Partial<CourierServicePayload>
): Promise<{ service: CourierServiceDto; message: string }> {
  return apiClient.patch<{ service: CourierServiceDto; message: string }>(
    `/cms/services/${encodeURIComponent(id)}`,
    payload
  );
}

export async function deleteAdminCourierService(
  id: string
): Promise<{ id: string; message: string }> {
  return apiClient.delete<{ id: string; message: string }>(
    `/cms/services/${encodeURIComponent(id)}`
  );
}

export interface WebsiteFaqPayload {
  category: FaqCategory;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
}

export async function createAdminWebsiteFaq(
  payload: WebsiteFaqPayload
): Promise<{ faq: WebsiteFaqDto; message: string }> {
  return apiClient.post<{ faq: WebsiteFaqDto; message: string }>(
    "/cms/faqs",
    payload
  );
}

export async function updateAdminWebsiteFaq(
  id: string,
  payload: Partial<WebsiteFaqPayload>
): Promise<{ faq: WebsiteFaqDto; message: string }> {
  return apiClient.patch<{ faq: WebsiteFaqDto; message: string }>(
    `/cms/faqs/${encodeURIComponent(id)}`,
    payload
  );
}

export async function deleteAdminWebsiteFaq(
  id: string
): Promise<{ id: string; message: string }> {
  return apiClient.delete<{ id: string; message: string }>(
    `/cms/faqs/${encodeURIComponent(id)}`
  );
}

export interface WebsitePostPayload {
  title: string;
  slug?: string;
  category: string;
  excerpt: string;
  content: string;
  coverImageUrl?: string | null;
  publishedDate: string;
  sortOrder: number;
  isPublished: boolean;
}

export async function createAdminWebsitePost(
  payload: WebsitePostPayload
): Promise<{ post: WebsitePostDto; message: string }> {
  return apiClient.post<{ post: WebsitePostDto; message: string }>(
    "/cms/posts",
    payload
  );
}

export async function updateAdminWebsitePost(
  id: string,
  payload: Partial<WebsitePostPayload>
): Promise<{ post: WebsitePostDto; message: string }> {
  return apiClient.patch<{ post: WebsitePostDto; message: string }>(
    `/cms/posts/${encodeURIComponent(id)}`,
    payload
  );
}

export async function deleteAdminWebsitePost(
  id: string
): Promise<{ id: string; message: string }> {
  return apiClient.delete<{ id: string; message: string }>(
    `/cms/posts/${encodeURIComponent(id)}`
  );
}

export async function uploadAdminPostImage(
  id: string,
  file: File
): Promise<{ post: WebsitePostDto; message: string }> {
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch(
    `${adminEnv.apiBaseUrl}/cms/posts/${encodeURIComponent(id)}/image`,
    {
      method: "POST",
      body: formData,
      credentials: "include",
    }
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error?.message ?? "Failed to upload post image.");
  }
  return json.data as { post: WebsitePostDto; message: string };
}
