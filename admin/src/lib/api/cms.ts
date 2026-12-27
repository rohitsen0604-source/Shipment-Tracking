import type {
  AdminCmsBundle,
  CourierServiceDto,
  FaqCategory,
  ServiceIconName,
  WebsiteContentDto,
  WebsiteFaqDto,
} from "@/types/cms";
import { apiClient } from "./client";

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
  icon: ServiceIconName;
  sortOrder: number;
  isActive: boolean;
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
