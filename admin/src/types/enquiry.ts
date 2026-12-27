export type EnquiryStatus = "NEW" | "IN_REVIEW" | "RESOLVED";

export interface CustomerEnquiryDto {
  id: string;
  referenceCode: string;
  name: string;
  email: string;
  phone: string | null;
  trackingNumber: string | null;
  subject: string;
  message: string;
  source: string;
  status: EnquiryStatus;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiriesListResponse {
  items: CustomerEnquiryDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  counts: {
    all: number;
    new: number;
    inReview: number;
    resolved: number;
  };
}
