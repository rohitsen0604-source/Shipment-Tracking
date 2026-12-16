# Client Demonstration Guide (5–10 Minutes)

## Before the Demo

1. Ensure PostgreSQL is running and migrations are applied:
   ```bash
   cd backend
   npx prisma migrate deploy
   npm run prisma:seed
   # Optional: populate 30 synthetic demo shipments across all 10 statuses
   npm run seed:demo
   ```
2. Start all three applications from the repository root:
   ```bash
   npm run dev
   ```
   - Customer Website: `http://localhost:3000`
   - Admin Console: `http://localhost:3001`
   - Backend API Health: `http://localhost:5000/api/health`
3. Keep your configured `SEED_ADMIN_EMAIL` / password from `backend/.env` ready (never expose credentials in slides or screenshots).

---

## Step-by-Step Presentation Flow

1. **Open Customer Website (`http://localhost:3000`)**
   - Highlight the clean editorial layout, navigation bar, company branding, and hero shipment tracking bar.
   - Show the **Services**, **How It Works**, and **Contact** sections using live Company Settings.
2. **Open Separate Admin Application (`http://localhost:3001/login`)**
   - Explain the strict separation: customers never share the admin interface, while both apps share one API and PostgreSQL database.
   - Log in with the configured Admin account.
3. **Admin Dashboard (`/dashboard`)**
   - Review real-time PostgreSQL KPI counters (Total, Booked, In Transit, Out for Delivery, Delivered, Failed, etc.), distribution chart, recent shipments, and activity feed.
4. **Create New Shipment (`/shipments/create`)**
   - Fill Sender, Receiver, Parcel, and Route fields (e.g. Indore → Mumbai) and submit.
   - Show the confirmation modal with the **automatically generated tracking number**.
5. **View & Download AWB Receipt (`/shipments/[id]/receipt`)**
   - Click **View / Print AWB Receipt**.
   - Show the dynamic **CODE128 barcode**, **QR code** (linked to public tracking URL), toggle **A4** vs **4×6 Shipping Label**, and click **Download PDF**.
   - Copy the tracking number from the modal/receipt.
6. **Public Customer Tracking (`/track` or homepage search)**
   - Paste the copied tracking number on `http://localhost:3000` and click **Track Shipment**.
   - Point out the **initial `BOOKED` milestone**, animated loading screen, and privacy protection (sender/receiver phone numbers, private addresses, and internal notes are hidden).
7. **Live Status Lifecycle Updates (Admin → Customer)**
   - Return to Admin (`Shipment Details` or `Update Status`), move the shipment to **`PICKED_UP`**, then **`IN_TRANSIT`** with a real hub location (e.g., `Nashik Sorting Centre`) and public description.
   - Switch back to the Customer tracking tab: watch it refresh automatically (every 15 seconds or click **Refresh Tracking**) to display the new milestone immediately.
   - Advance to **`OUT_FOR_DELIVERY`** and finally **`DELIVERED`**, noting the confirmation modal and complete chronological timeline.
8. **Dashboard Refresh & Reports (`/dashboard` & `/reports`)**
   - Return to `/dashboard` to show updated Delivered counts.
   - Open `/reports`, filter by date range (`Today` / `Last 7 Days`) or status, inspect charts, and click **Export Filtered CSV** to open the Excel-ready report.
9. **Company Branding Settings (`/settings`)**
   - Update company tagline/contact details or upload a logo in `/settings`, save, and reload the Customer website and AWB receipt to show dynamic branding propagation without code edits.
