"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Alert } from "@/components/ui/Alert";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { certificateSvg, HEIGHT, WIDTH, type CertificateData } from "./certificate";
import { embedAssets } from "./embed";

const LOGO = "/brand/devtech-logo-blue.png";
const LUMI = "/mascot/lumi.png";

/** The certificate, and the same drawing as a PNG or PDF made in the browser. */
export function CertificateView({ data }: { data: CertificateData }) {
  const t = useTranslations("certificates");
  const locale = useLocale();
  const [busy, setBusy] = useState<null | "pdf" | "png">(null);
  const [failed, setFailed] = useState(false);

  const text = useMemo(
    () => ({
      community: t("communityLine"),
      heading: t("certHeading"),
      awardedTo: t("awardedTo"),
      forEvent: t("forEvent"),
      number: t("number", { no: data.certNo }),
      verify: t("verifyLine"),
      reasonFirst: locale === "en",
    }),
    [t, locale, data.certNo],
  );
  const svg = useMemo(
    () => certificateSvg(data, text, { display: "var(--font-archivo),Arial,sans-serif", sans: "var(--font-onest),Arial,sans-serif", logo: LOGO, lumi: LUMI }),
    [data, text],
  );

  async function toImage(type: "image/png" | "image/jpeg", scale = 2): Promise<Blob> {
    const markup = certificateSvg(data, text, await embedAssets({ logo: LOGO, lumi: LUMI }));
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = WIDTH * scale;
      canvas.height = HEIGHT * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas context");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), type, 0.94));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function savePng() {
    const url = URL.createObjectURL(await toImage("image/png"));
    const a = document.createElement("a");
    a.href = url;
    a.download = `sertifikat-${data.certNo}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function savePdf() {
    // A JPEG goes into the file as it is; a PNG would be unpacked and make the PDF almost 30 MB.
    const bytes = new Uint8Array(await (await toImage("image/jpeg")).arrayBuffer());
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: [WIDTH, HEIGHT] });
    pdf.addImage(bytes, "JPEG", 0, 0, WIDTH, HEIGHT);
    pdf.save(`sertifikat-${data.certNo}.pdf`);
  }

  async function download(kind: "pdf" | "png") {
    setBusy(kind);
    setFailed(false);
    try {
      await (kind === "pdf" ? savePdf() : savePng());
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      {/* A fully controlled SVG string: every dynamic text in it is XML-escaped. */}
      <div className="paper" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="mt-8 flex flex-wrap gap-4">
        <button type="button" onClick={() => download("pdf")} disabled={busy !== null} aria-busy={busy === "pdf"} className={buttonClasses({ size: "lg" })}>
          {busy === "pdf" ? t("preparing") : t("downloadPdf")}
        </button>
        <button type="button" onClick={() => download("png")} disabled={busy !== null} aria-busy={busy === "png"} className={buttonClasses({ size: "lg", variant: "secondary" })}>
          {busy === "png" ? t("preparing") : t("downloadPng")}
        </button>
      </div>
      {failed && (
        <Alert tone="error" className="mt-5">
          {t("downloadFailed")}
        </Alert>
      )}
    </div>
  );
}
