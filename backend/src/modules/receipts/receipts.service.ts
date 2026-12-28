import bwipjs from "bwip-js";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import { formatIstDate, formatIstTime } from "../../utils/istTime";
import {
  getCompanySettingsForAdmin,
  readCompanyLogoFile,
} from "../settings/settings.service";
import { SHIPMENT_STATUS_LABELS } from "../shipments/shipmentStatus";

export type ReceiptFormat = "a4" | "label";

const RECEIPT_SHIPMENT_SELECT = {
  id: true,
  trackingNumber: true,
  senderName: true,
  senderPhone: true,
  senderAddress: true,
  senderCity: true,
  senderState: true,
  senderPincode: true,
  receiverName: true,
  receiverPhone: true,
  receiverAddress: true,
  receiverCity: true,
  receiverState: true,
  receiverPincode: true,
  origin: true,
  destination: true,
  shipmentType: true,
  parcelDescription: true,
  packageCount: true,
  weight: true,
  dimensions: true,
  declaredValue: true,
  currentStatus: true,
  bookingDate: true,
  expectedDeliveryDate: true,
  specialInstructions: true,
  updatedAt: true,
} as const;

const fetchShipmentForReceipt = async (shipmentId: string) => {
  const cleanId = shipmentId.trim();
  if (!cleanId) {
    throw new AppError("Shipment ID is required.", 400, "INVALID_SHIPMENT_ID");
  }

  const shipment = await prisma.shipment.findUnique({
    where: { id: cleanId },
    select: RECEIPT_SHIPMENT_SELECT,
  });

  if (!shipment) {
    throw new AppError("Shipment not found.", 404, "SHIPMENT_NOT_FOUND");
  }

  return shipment;
};

const generateBarcodePng = async (trackingNumber: string): Promise<Buffer> => {
  return bwipjs.toBuffer({
    bcid: "code128",
    text: trackingNumber,
    scale: 3,
    height: 13,
    includetext: true,
    textxalign: "center",
    textsize: 9,
    paddingwidth: 8,
    paddingheight: 5,
    backgroundcolor: "FFFFFF",
    barcolor: "111827",
    textcolor: "111827",
  });
};

const generateQrPng = async (trackingUrl: string): Promise<Buffer> => {
  return QRCode.toBuffer(trackingUrl, {
    type: "png",
    width: 220,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#111827",
      light: "#FFFFFF",
    },
  });
};

const formatDisplayDate = (date: Date | null): string => {
  if (!date) return "Not specified";
  return formatIstDate(date);
};

const joinParts = (parts: Array<string | null | undefined>): string =>
  parts
    .map((p) => (p ?? "").trim())
    .filter(Boolean)
    .join(", ");

export const getShipmentReceiptData = async (shipmentId: string) => {
  const [shipment, company] = await Promise.all([
    fetchShipmentForReceipt(shipmentId),
    getCompanySettingsForAdmin(),
  ]);

  const trackingUrl = `${company.customerTrackingUrl.replace(/\/+$/, "")}/track/${encodeURIComponent(
    shipment.trackingNumber
  )}`;

  const [barcodePng, qrPng] = await Promise.all([
    generateBarcodePng(shipment.trackingNumber),
    generateQrPng(trackingUrl),
  ]);

  return {
    shipment: {
      ...shipment,
      statusLabel:
        SHIPMENT_STATUS_LABELS[shipment.currentStatus] ?? shipment.currentStatus,
      weight: Number(shipment.weight),
      declaredValue:
        shipment.declaredValue !== null ? Number(shipment.declaredValue) : null,
      bookingDateIst: `${formatIstDate(shipment.bookingDate)} ${formatIstTime(
        shipment.bookingDate
      )} IST`,
      expectedDeliveryIst: shipment.expectedDeliveryDate
        ? formatIstDate(shipment.expectedDeliveryDate)
        : null,
    },
    company: {
      companyName: company.companyName,
      tagline: company.tagline,
      logoUrl: company.logoUrl,
      address: company.address,
      city: company.city,
      state: company.state,
      pincode: company.pincode,
      phone: company.phone,
      supportEmail: company.supportEmail,
      websiteUrl: company.websiteUrl,
      businessHours: company.businessHours,
      gstNumber: company.gstNumber,
      registrationNumber: company.registrationNumber,
      customerTrackingUrl: company.customerTrackingUrl,
      defaultSupportMessage: company.defaultSupportMessage,
      receiptFooter: company.receiptFooter,
      receiptTerms: company.receiptTerms,
    },
    trackingUrl,
    barcodeDataUrl: `data:image/png;base64,${barcodePng.toString("base64")}`,
    qrDataUrl: `data:image/png;base64,${qrPng.toString("base64")}`,
  };
};

const renderPdfBuffer = (
  build: (doc: PDFKit.PDFDocument) => void,
  options: PDFKit.PDFDocumentOptions
): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      autoFirstPage: true,
      compress: true,
      ...options,
    });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", (err) => reject(err));

    try {
      build(doc);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

const canEmbedLogoInPdf = (
  logo: { buffer: Buffer; mimeType: string } | null
): logo is { buffer: Buffer; mimeType: string } => {
  if (!logo) return false;
  return logo.mimeType === "image/png" || logo.mimeType === "image/jpeg";
};

export const generateShipmentReceiptPdf = async (
  shipmentId: string,
  format: ReceiptFormat
): Promise<{
  buffer: Buffer;
  filename: string;
}> => {
  const [shipment, company, logoFile] = await Promise.all([
    fetchShipmentForReceipt(shipmentId),
    getCompanySettingsForAdmin(),
    readCompanyLogoFile(),
  ]);

  const trackingUrl = `${company.customerTrackingUrl.replace(/\/+$/, "")}/track/${encodeURIComponent(
    shipment.trackingNumber
  )}`;

  const [barcodePng, qrPng] = await Promise.all([
    generateBarcodePng(shipment.trackingNumber),
    generateQrPng(trackingUrl),
  ]);

  const filename =
    format === "label"
      ? `LABEL-${shipment.trackingNumber}.pdf`
      : `AWB-${shipment.trackingNumber}.pdf`;

  if (format === "label") {
    const buffer = await renderPdfBuffer(
      (doc) => {
        const pageW = 288; // 4 in
        const pageH = 432; // 6 in
        const m = 12;
        const innerW = pageW - m * 2;

        // Outer frame
        doc
          .lineWidth(1)
          .strokeColor("#1F2937")
          .rect(m, m, innerW, pageH - m * 2)
          .stroke();

        // Top Brand Bar
        doc.rect(m, m, innerW, 40).fill("#1F2937");
        let brandTextX = m + 8;
        if (canEmbedLogoInPdf(logoFile)) {
          try {
            doc.image(logoFile.buffer, m + 8, m + 6, {
              fit: [26, 26],
              align: "center",
              valign: "center",
            });
            brandTextX = m + 40;
          } catch {
            // Fall back to text-only header
          }
        }

        doc
          .fillColor("#FFFFFF")
          .font("Helvetica-Bold")
          .fontSize(11)
          .text(company.companyName, brandTextX, m + 8, {
            width: 145,
            ellipsis: true,
          });
        doc
          .fillColor("#7DD3FC")
          .font("Helvetica-Bold")
          .fontSize(7)
          .text("SHIPPING LABEL", brandTextX, m + 23);

        doc
          .fillColor("#FFFFFF")
          .font("Helvetica-Bold")
          .fontSize(8)
          .text(shipment.shipmentType.toUpperCase(), m + innerW - 88, m + 10, {
            width: 80,
            align: "right",
          });
        doc
          .fillColor("#D1D5DB")
          .font("Helvetica")
          .fontSize(7)
          .text(
            formatIstDate(shipment.bookingDate),
            m + innerW - 88,
            m + 22,
            {
              width: 80,
              align: "right",
            }
          );

        // Route Banner
        let y = m + 46;
        doc.rect(m + 6, y, innerW - 12, 34).fill("#F9FAFB");
        doc
          .lineWidth(0.6)
          .strokeColor("#D1D5DB")
          .rect(m + 6, y, innerW - 12, 34)
          .stroke();
        doc
          .fillColor("#6B7280")
          .font("Helvetica-Bold")
          .fontSize(6.5)
          .text("ROUTE", m + 12, y + 5);
        doc
          .fillColor("#111827")
          .font("Helvetica-Bold")
          .fontSize(10.5)
          .text(
            `${shipment.origin}  ->  ${shipment.destination}`,
            m + 12,
            y + 15,
            {
              width: innerW - 24,
              ellipsis: true,
            }
          );

        // Barcode Section
        y += 40;
        doc
          .fillColor("#6B7280")
          .font("Helvetica-Bold")
          .fontSize(6.5)
          .text("AWB / TRACKING NUMBER", m + 8, y, {
            width: innerW - 16,
            align: "center",
          });
        y += 9;
        doc.image(barcodePng, m + 20, y, {
          fit: [innerW - 40, 56],
          align: "center",
        });

        y += 62;
        doc
          .lineWidth(0.6)
          .strokeColor("#E5E7EB")
          .moveTo(m + 6, y)
          .lineTo(m + innerW - 6, y)
          .stroke();

        // Deliver To Box (Prominent)
        y += 6;
        doc
          .fillColor("#00A0E3")
          .font("Helvetica-Bold")
          .fontSize(7.5)
          .text("DELIVER TO (RECEIVER)", m + 10, y);
        y += 10;
        doc
          .fillColor("#111827")
          .font("Helvetica-Bold")
          .fontSize(9.5)
          .text(shipment.receiverName, m + 10, y, {
            width: innerW - 20,
            ellipsis: true,
          });
        y += 12;
        doc
          .fillColor("#374151")
          .font("Helvetica")
          .fontSize(7.5)
          .text(
            `${shipment.receiverAddress}, ${shipment.receiverCity}, ${shipment.receiverState} - ${shipment.receiverPincode}`,
            m + 10,
            y,
            {
              width: innerW - 20,
              height: 28,
              ellipsis: true,
            }
          );
        y += 28;
        doc
          .fillColor("#111827")
          .font("Helvetica-Bold")
          .fontSize(7.5)
          .text(`Tel: ${shipment.receiverPhone}`, m + 10, y);

        y += 13;
        doc
          .lineWidth(0.6)
          .strokeColor("#E5E7EB")
          .moveTo(m + 6, y)
          .lineTo(m + innerW - 6, y)
          .stroke();

        // Sender & Parcel Meta (2 columns)
        y += 6;
        const colW = (innerW - 24) / 2;
        doc
          .fillColor("#6B7280")
          .font("Helvetica-Bold")
          .fontSize(6.5)
          .text("FROM (SENDER)", m + 10, y);
        doc.text("CONSIGNMENT", m + 14 + colW, y);

        y += 9;
        doc
          .fillColor("#111827")
          .font("Helvetica-Bold")
          .fontSize(8)
          .text(shipment.senderName, m + 10, y, { width: colW, ellipsis: true });
        doc
          .font("Helvetica")
          .fontSize(7.5)
          .text(
            `Pkgs: ${shipment.packageCount} | Wt: ${Number(shipment.weight)} kg`,
            m + 14 + colW,
            y,
            { width: colW }
          );

        y += 11;
        doc
          .fillColor("#374151")
          .font("Helvetica")
          .fontSize(7)
          .text(
            `${shipment.senderCity}, ${shipment.senderState} - ${shipment.senderPincode}`,
            m + 10,
            y,
            { width: colW, ellipsis: true }
          );
        doc.text(
          `Est. Delivery: ${formatDisplayDate(shipment.expectedDeliveryDate)}`,
          m + 14 + colW,
          y,
          { width: colW, ellipsis: true }
        );

        y += 10;
        doc.text(`Tel: ${shipment.senderPhone}`, m + 10, y, {
          width: colW,
          ellipsis: true,
        });
        doc.text(shipment.parcelDescription ?? "General Parcel", m + 14 + colW, y, {
          width: colW,
          height: 18,
          ellipsis: true,
        });

        // Bottom QR + Tracking Link
        const qrTop = pageH - m - 84;
        doc
          .lineWidth(0.6)
          .strokeColor("#E5E7EB")
          .moveTo(m + 6, qrTop - 6)
          .lineTo(m + innerW - 6, qrTop - 6)
          .stroke();

        doc.image(qrPng, m + 10, qrTop, { fit: [68, 68] });
        doc
          .fillColor("#111827")
          .font("Helvetica-Bold")
          .fontSize(7.5)
          .text("SCAN TO TRACK", m + 86, qrTop + 4);
        doc
          .fillColor("#4B5563")
          .font("Helvetica")
          .fontSize(6.5)
          .text(trackingUrl, m + 86, qrTop + 16, {
            width: innerW - 94,
            height: 28,
            ellipsis: true,
          });

        if (company.phone || company.supportEmail) {
          doc
            .fillColor("#6B7280")
            .font("Helvetica")
            .fontSize(6.5)
            .text(
              joinParts([company.phone, company.supportEmail]),
              m + 86,
              qrTop + 48,
              { width: innerW - 94, ellipsis: true }
            );
        }
      },
      {
        size: [288, 432],
        margin: 0,
        info: {
          Title: `Shipping Label ${shipment.trackingNumber}`,
          Author: company.companyName,
        },
      }
    );

    return { buffer, filename };
  }

  // Standard A4 AWB / Consignment Receipt
  const buffer = await renderPdfBuffer(
    (doc) => {
      const pageW = 595.28;
      const m = 34;
      const contentW = pageW - m * 2;

      const hasLogo = canEmbedLogoInPdf(logoFile);
      const textLeft = hasLogo ? m + 80 : m + 16;
      const companyTextWidth = hasLogo ? 255 : 315;

      const companyLocationLine = joinParts([
        company.address,
        company.city,
        company.state,
        company.pincode,
      ]);
      const companyContactLine = joinParts([
        company.phone ? `Tel: ${company.phone}` : null,
        company.supportEmail,
        company.websiteUrl,
      ]);

      doc.font("Helvetica-Bold").fontSize(8.5);
      const taglineH = company.tagline
        ? Math.ceil(doc.heightOfString(company.tagline, { width: companyTextWidth })) + 3
        : 0;
      doc.font("Helvetica").fontSize(7.5);
      const locationH = companyLocationLine
        ? Math.ceil(doc.heightOfString(companyLocationLine, { width: companyTextWidth })) + 3
        : 0;
      const contactH = companyContactLine
        ? Math.ceil(doc.heightOfString(companyContactLine, { width: companyTextWidth })) + 2
        : 0;
      const headerH = Math.max(88, 36 + taglineH + locationH + contactH + 10);

      // Top Dark Accent Header
      doc.rect(m, m, contentW, headerH).fill("#1F2937");
      if (hasLogo && logoFile) {
        try {
          doc.rect(m + 14, m + 14, 54, 54).fill("#FFFFFF");
          doc.image(logoFile.buffer, m + 18, m + 18, {
            fit: [46, 46],
            align: "center",
            valign: "center",
          });
        } catch {
          // Ignore non-embeddable logo
        }
      }

      doc
        .fillColor("#FFFFFF")
        .font("Helvetica-Bold")
        .fontSize(17)
        .text(company.companyName, textLeft, m + 14, {
          width: companyTextWidth,
          ellipsis: true,
        });

      let companyMetaY = m + 36;
      if (company.tagline) {
        doc
          .fillColor("#7DD3FC")
          .font("Helvetica-Bold")
          .fontSize(8.5)
          .text(company.tagline, textLeft, companyMetaY, {
            width: companyTextWidth,
            ellipsis: true,
          });
        companyMetaY += taglineH;
      }

      if (companyLocationLine) {
        doc
          .fillColor("#D1D5DB")
          .font("Helvetica")
          .fontSize(7.5)
          .text(companyLocationLine, textLeft, companyMetaY, {
            width: companyTextWidth,
          });
        companyMetaY += locationH;
      }

      if (companyContactLine) {
        doc
          .fillColor("#D1D5DB")
          .font("Helvetica")
          .fontSize(7.5)
          .text(companyContactLine, textLeft, companyMetaY, {
            width: companyTextWidth,
          });
      }

      // Right Title Badge inside Header
      const rightX = m + contentW - 195;
      doc
        .fillColor("#00A0E3")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("AIR WAYBILL / CONSIGNMENT RECEIPT", rightX, m + 14, {
          width: 180,
          align: "right",
        });
      doc
        .fillColor("#FFFFFF")
        .font("Helvetica-Bold")
        .fontSize(13)
        .text(shipment.trackingNumber, rightX, m + 28, {
          width: 180,
          align: "right",
        });
      doc
        .fillColor("#D1D5DB")
        .font("Helvetica")
        .fontSize(8)
        .text(
          `Booked: ${formatIstDate(shipment.bookingDate)} ${formatIstTime(
            shipment.bookingDate
          )} IST`,
          rightX,
          m + 47,
          { width: 180, align: "right" }
        );
      doc
        .fillColor("#7DD3FC")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text(
          `Service: ${shipment.shipmentType} | Status: ${
            SHIPMENT_STATUS_LABELS[shipment.currentStatus] ??
            shipment.currentStatus
          }`,
          rightX,
          m + 60,
          { width: 180, align: "right" }
        );

      let y = m + headerH + 12;

      // Barcode & QR Strip
      doc
        .lineWidth(0.8)
        .strokeColor("#D1D5DB")
        .fillColor("#F9FAFB")
        .rect(m, y, contentW, 102)
        .fillAndStroke();

      doc
        .fillColor("#6B7280")
        .font("Helvetica-Bold")
        .fontSize(7.5)
        .text("CONSIGNMENT BARCODE (CODE128)", m + 16, y + 10);
      doc.image(barcodePng, m + 16, y + 23, {
        fit: [290, 68],
      });

      // QR on right
      doc
        .lineWidth(0.8)
        .strokeColor("#E5E7EB")
        .moveTo(m + contentW - 188, y + 10)
        .lineTo(m + contentW - 188, y + 92)
        .stroke();

      doc.image(qrPng, m + contentW - 176, y + 11, { fit: [80, 80] });
      doc
        .fillColor("#111827")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("TRACK ONLINE", m + contentW - 90, y + 18, { width: 80 });
      doc
        .fillColor("#4B5563")
        .font("Helvetica")
        .fontSize(7)
        .text(
          "Scan QR code to view live shipment updates.",
          m + contentW - 90,
          y + 32,
          { width: 80 }
        );

      y += 114;

      // Route Highlight Bar
      doc
        .lineWidth(0.8)
        .strokeColor("#00A0E3")
        .fillColor("#E6F6FD")
        .rect(m, y, contentW, 44)
        .fillAndStroke();

      const thirdW = contentW / 3;
      doc
        .fillColor("#0279B6")
        .font("Helvetica-Bold")
        .fontSize(7)
        .text("ORIGIN", m + 14, y + 8);
      doc
        .fillColor("#111827")
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .text(shipment.origin, m + 14, y + 20, {
          width: thirdW - 20,
          ellipsis: true,
        });

      doc
        .fillColor("#0279B6")
        .font("Helvetica-Bold")
        .fontSize(7)
        .text("DESTINATION", m + thirdW + 14, y + 8);
      doc
        .fillColor("#111827")
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .text(shipment.destination, m + thirdW + 14, y + 20, {
          width: thirdW - 20,
          ellipsis: true,
        });

      doc
        .fillColor("#0279B6")
        .font("Helvetica-Bold")
        .fontSize(7)
        .text("EXPECTED DELIVERY", m + thirdW * 2 + 14, y + 8);
      doc
        .fillColor("#111827")
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .text(
          formatDisplayDate(shipment.expectedDeliveryDate),
          m + thirdW * 2 + 14,
          y + 20,
          { width: thirdW - 20, ellipsis: true }
        );

      y += 56;

      // Sender & Receiver 2-Column Section
      const halfW = (contentW - 12) / 2;
      const partyBoxH = 124;

      // Sender box
      doc
        .lineWidth(0.8)
        .strokeColor("#D1D5DB")
        .rect(m, y, halfW, partyBoxH)
        .stroke();
      doc.rect(m, y, halfW, 22).fill("#F3F4F6");
      doc
        .fillColor("#1F2937")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("SENDER INFORMATION", m + 10, y + 7);
      doc
        .fillColor("#111827")
        .font("Helvetica-Bold")
        .fontSize(10)
        .text(shipment.senderName, m + 10, y + 30, {
          width: halfW - 20,
          ellipsis: true,
        });
      doc
        .fillColor("#374151")
        .font("Helvetica")
        .fontSize(8.5)
        .text(`Phone: ${shipment.senderPhone}`, m + 10, y + 46, {
          width: halfW - 20,
        });
      doc.text(shipment.senderAddress ?? "", m + 10, y + 61, {
        width: halfW - 20,
        height: 30,
        ellipsis: true,
      });
      doc
        .font("Helvetica-Bold")
        .text(
          `${shipment.senderCity}, ${shipment.senderState} - ${shipment.senderPincode}`,
          m + 10,
          y + 96,
          { width: halfW - 20, ellipsis: true }
        );

      // Receiver box
      const rx = m + halfW + 12;
      doc
        .lineWidth(0.8)
        .strokeColor("#D1D5DB")
        .rect(rx, y, halfW, partyBoxH)
        .stroke();
      doc.rect(rx, y, halfW, 22).fill("#F3F4F6");
      doc
        .fillColor("#1F2937")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("RECEIVER INFORMATION", rx + 10, y + 7);
      doc
        .fillColor("#111827")
        .font("Helvetica-Bold")
        .fontSize(10)
        .text(shipment.receiverName, rx + 10, y + 30, {
          width: halfW - 20,
          ellipsis: true,
        });
      doc
        .fillColor("#374151")
        .font("Helvetica")
        .fontSize(8.5)
        .text(`Phone: ${shipment.receiverPhone}`, rx + 10, y + 46, {
          width: halfW - 20,
        });
      doc.text(shipment.receiverAddress ?? "", rx + 10, y + 61, {
        width: halfW - 20,
        height: 30,
        ellipsis: true,
      });
      doc
        .font("Helvetica-Bold")
        .text(
          `${shipment.receiverCity}, ${shipment.receiverState} - ${shipment.receiverPincode}`,
          rx + 10,
          y + 96,
          { width: halfW - 20, ellipsis: true }
        );

      y += partyBoxH + 14;

      // Shipment Details Box
      const detailsH = 128;
      doc
        .lineWidth(0.8)
        .strokeColor("#D1D5DB")
        .rect(m, y, contentW, detailsH)
        .stroke();
      doc.rect(m, y, contentW, 22).fill("#F3F4F6");
      doc
        .fillColor("#1F2937")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("CONSIGNMENT DETAILS (NON-NEGOTIABLE AWB)", m + 10, y + 7);

      const gridY = y + 30;
      const col3 = (contentW - 24) / 3;

      const drawMeta = (
        label: string,
        val: string,
        xPos: number,
        yPos: number,
        width: number
      ) => {
        doc
          .fillColor("#6B7280")
          .font("Helvetica-Bold")
          .fontSize(7)
          .text(label, xPos, yPos);
        doc
          .fillColor("#111827")
          .font("Helvetica-Bold")
          .fontSize(9)
          .text(val, xPos, yPos + 10, { width, ellipsis: true });
      };

      drawMeta(
        "NUMBER OF PACKAGES",
        `${shipment.packageCount}`,
        m + 12,
        gridY,
        col3
      );
      drawMeta(
        "ACTUAL WEIGHT",
        `${Number(shipment.weight)} kg`,
        m + 12 + col3,
        gridY,
        col3
      );
      drawMeta(
        "DIMENSIONS",
        shipment.dimensions || "Not specified",
        m + 12 + col3 * 2,
        gridY,
        col3
      );

      drawMeta(
        "DECLARED VALUE",
        shipment.declaredValue !== null
          ? `INR ${Number(shipment.declaredValue).toLocaleString("en-IN")}`
          : "Not declared",
        m + 12,
        gridY + 34,
        col3
      );
      drawMeta(
        "PARCEL DESCRIPTION",
        shipment.parcelDescription ?? "General Parcel",
        m + 12 + col3,
        gridY + 34,
        col3 * 2
      );

      drawMeta(
        "HANDLING / SPECIAL INSTRUCTIONS",
        shipment.specialInstructions || "Standard handling",
        m + 12,
        gridY + 68,
        contentW - 24
      );

      y += detailsH + 16;

      // Footer & Signature Area
      const footerH = 148;
      doc
        .lineWidth(0.8)
        .strokeColor("#D1D5DB")
        .rect(m, y, contentW, footerH)
        .stroke();

      const termsWidth = contentW - 190;
      doc
        .fillColor("#1F2937")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("TRACKING & CONSIGNMENT NOTES", m + 12, y + 12);
      doc
        .fillColor("#4B5563")
        .font("Helvetica")
        .fontSize(7.5)
        .text(`Track online at: ${trackingUrl}`, m + 12, y + 25, {
          width: termsWidth,
          ellipsis: true,
        });

      const footerNotes: string[] = [];
      if (company.receiptFooter) footerNotes.push(company.receiptFooter);
      if (company.receiptTerms) footerNotes.push(company.receiptTerms);
      if (company.gstNumber) footerNotes.push(`GSTIN: ${company.gstNumber}`);
      if (company.registrationNumber) {
        footerNotes.push(`Reg. No: ${company.registrationNumber}`);
      }
      if (footerNotes.length === 0) {
        footerNotes.push(
          "This consignment receipt serves as proof of booking. Track live updates anytime using your tracking number."
        );
      }

      doc
        .fillColor("#4B5563")
        .font("Helvetica")
        .fontSize(7.5)
        .text(footerNotes.join("\n"), m + 12, y + 40, {
          width: termsWidth,
          height: 94,
          ellipsis: true,
        });

      // Signature Box
      const sigX = m + contentW - 166;
      doc
        .lineWidth(0.6)
        .strokeColor("#E5E7EB")
        .moveTo(sigX - 10, y + 10)
        .lineTo(sigX - 10, y + footerH - 10)
        .stroke();
      doc
        .fillColor("#6B7280")
        .font("Helvetica-Bold")
        .fontSize(7.5)
        .text("AUTHORIZED SIGNATURE", sigX, y + 14, {
          width: 154,
          align: "center",
        });
      doc
        .lineWidth(0.8)
        .strokeColor("#9CA3AF")
        .moveTo(sigX + 12, y + 102)
        .lineTo(sigX + 142, y + 102)
        .stroke();
      doc
        .fillColor("#6B7280")
        .font("Helvetica")
        .fontSize(7)
        .text(company.companyName, sigX, y + 110, {
          width: 154,
          align: "center",
          ellipsis: true,
        });
    },
    {
      size: "A4",
      margin: 0,
      info: {
        Title: `AWB Receipt ${shipment.trackingNumber}`,
        Author: company.companyName,
      },
    }
  );

  return { buffer, filename };
};
