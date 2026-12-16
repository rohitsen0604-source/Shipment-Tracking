import { redirect } from "next/navigation";

export default function LegacyNewShipmentRedirectPage() {
  redirect("/shipments/create");
}
