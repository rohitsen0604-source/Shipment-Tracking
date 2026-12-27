import { apiClient } from "@/lib/api/client";
import type { PublicCmsBundle } from "@/types/cms";

export async function fetchPublicCmsBundle(): Promise<PublicCmsBundle> {
  return apiClient.get<PublicCmsBundle>("/public/cms", {
    cache: "no-store",
  });
}
