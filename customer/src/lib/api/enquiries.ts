import { apiClient } from "@/lib/api/client";

export interface SubmitEnquiryPayload {
  name: string;
  email: string;
  phone?: string;
  trackingNumber?: string;
  subject: string;
  message: string;
  source: "contact" | "support";
}

export interface SubmitEnquiryResult {
  enquiry: {
    id: string;
    referenceCode: string;
    name: string;
    email: string;
    subject: string;
    status: string;
    createdAt: string;
  };
  message: string;
}

export async function submitPublicEnquiry(
  payload: SubmitEnquiryPayload
): Promise<SubmitEnquiryResult> {
  return apiClient.post<SubmitEnquiryResult>("/public/enquiries", payload);
}
