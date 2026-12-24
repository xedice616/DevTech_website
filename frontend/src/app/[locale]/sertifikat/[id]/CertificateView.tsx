"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";

const W = 1600;
const H = 1131;

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface CertificateData {
  fullName: string;
  eventTitle: string;
  dateText: string;
  certNo: number;
  verifyUrl: string;
}

export function CertificateView({ data }: { data: CertificateData }) {
  const t = useTranslations("certificates");
  const [busy, setBusy] = useState<null | "pdf" | "png">(null);

  const svg = useMemo(() => {
    const name = escapeXml(data.fullName);
    const title = escapeXml(data.eventTitle);
    const serif = "Georgia, 'Times New Roman', serif";
    const sans = "Arial, Helvetica, sans-serif";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="#ffffff" stroke="#0E1B2E" stroke-width="4"/>
  <rect x="64" y="64" width="${W - 128}" height="${H - 128}" fill="none" stroke="#2DD4BF" stroke-width="2"/>
  <text x="${W / 2}" y="200" text-anchor="middle" font-family="${sans}" font-size="46" font-weight="700" letter-spacing="8" fill="#0E1B2E">DEVTECH</text>
  <text x="${W / 2}" y="245" text-anchor="middle" font-family="${sans}" font-size="24" letter-spacing="4" fill="#5B6B7F">${escapeXml(t("communityLine"))}</text>
  <text x="${W / 2}" y="380" text-anchor="middle" font-family="${serif}" font-size="84" font-weight="700" letter-spacing="10" fill="#0E1B2E">${escapeXml(t("certHeading"))}</text>
  <line x1="${W / 2 - 120}" y1="420" x2="${W / 2 + 120}" y2="420" stroke="#2DD4BF" stroke-width="4"/>
  <text x="${W / 2}" y="500" text-anchor="middle" font-family="${sans}" font-size="30" fill="#5B6B7F">${escapeXml(t("awardedTo"))}</text>
  <text x="${W / 2}" y="600" text-anchor="middle" font-family="${serif}" font-size="72" font-style="italic" fill="#0E1B2E">${name}</text>
  <text x="${W / 2}" y="700" text-anchor="middle" font-family="${sans}" font-size="34" font-weight="700" fill="#0E1B2E">«${title}»</text>
  <text x="${W / 2}" y="748" text-anchor="middle" font-family="${sans}" font-size="30" fill="#5B6B7F">${escapeXml(t("forEvent"))}</text>
  <text x="${W / 2}" y="840" text-anchor="middle" font-family="${sans}" font-size="28" fill="#0E1B2E">${escapeXml(data.dateText)}</text>
  <text x="140" y="1020" font-family="${sans}" font-size="26" font-weight="700" fill="#0E1B2E">${escapeXml(t("number", { no: data.certNo }))}</text>
  <text x="${W - 140}" y="1012" text-anchor="end" font-family="${sans}" font-size="22" fill="#5B6B7F">${escapeXml(t("verifyLine"))}</text>
  <text x="${W - 140}" y="1040" text-anchor="end" font-family="${sans}" font-size="22" fill="#2DD4BF">${escapeXml(data.verifyUrl)}</text>
</svg>`;
  }, [data, t]);

  async function toPngBlob(scale = 2): Promise<Blob> {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("svg load failed"));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas context");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"),
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function handlePng() {
    setBusy("png");
    try {
      downloadBlob(await toPngBlob(2), `sertifikat-${data.certNo}.png`);
    } finally {
      setBusy(null);
    }
  }

  async function handlePdf() {
    setBusy("pdf");
    try {
      const pngBlob = await toPngBlob(2);
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(pngBlob);
      });
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: [W, H] });
      pdf.addImage(dataUrl, "PNG", 0, 0, W, H);
      pdf.save(`sertifikat-${data.certNo}.pdf`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div
        className="w-full overflow-hidden rounded-2xl border border-line shadow-sm [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
        // Static, fully controlled SVG string (all dynamic text XML-escaped) — safe to inline.
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handlePdf} disabled={busy !== null} className={buttonClasses()}>
          {busy === "pdf" ? "…" : t("downloadPdf")}
        </button>
        <button
          type="button"
          onClick={handlePng}
          disabled={busy !== null}
          className={buttonClasses({ variant: "secondary" })}
        >
          {busy === "png" ? "…" : t("downloadPng")}
        </button>
      </div>
    </div>
  );
}
