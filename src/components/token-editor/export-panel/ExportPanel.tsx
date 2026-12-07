import { useState } from "react";

import type { ExportFailureItem } from "@/browser/tokenWorker";
import { Button } from "@/components/primitives/button/Button";
import type { ExportFormat } from "@/core/token/export/exportFormat";

import type { InvalidPreviewItem } from "./AttentionGroups";
import { AttentionList } from "./AttentionList";
import styles from "./ExportPanel.module.css";
import { WarningsDialog } from "./warnings-dialog/WarningsDialog";

type ExportPanelProps = {
  exportingFormat: ExportFormat | undefined;
  exportError: string | undefined;
  exportFailures: ExportFailureItem[];
  onExport: (format: ExportFormat) => void;
  isPreviewing: boolean;
  validCount: number;
  invalidCount: number;
  invalidItems: InvalidPreviewItem[];
};

const DOWNLOADS: {
  format: ExportFormat;
  label: string;
  variant: "primary" | "secondary";
}[] = [
  {
    format: "threeMf",
    label: "Download full plate (.3mf)",
    variant: "primary",
  },
  {
    format: "stlZip",
    label: "Download separate STLs (.zip)",
    variant: "secondary",
  },
];

type StatusTone = "neutral" | "ready" | "attention";

const STATUS_CLASS_BY_TONE: Record<StatusTone, string> = {
  neutral: styles.statusNeutral,
  ready: styles.statusReady,
  attention: styles.statusAttention,
};

const describeStatus = (
  isPreviewing: boolean,
  validCount: number,
  invalidCount: number,
): { tone: StatusTone; text: string } => {
  if (isPreviewing) {
    return { tone: "neutral", text: "Checking tokens..." };
  }

  const totalCount = validCount + invalidCount;

  if (totalCount === 0) {
    return { tone: "neutral", text: "No tokens selected." };
  }

  if (invalidCount > 0) {
    return {
      tone: "attention",
      text: `${invalidCount} of ${totalCount} tokens need attention.`,
    };
  }

  const tokenWord = validCount === 1 ? "token" : "tokens";

  return { tone: "ready", text: `${validCount} ${tokenWord} ready to print.` };
};

export const ExportPanel = ({
  exportingFormat,
  exportError,
  exportFailures,
  onExport,
  isPreviewing,
  validCount,
  invalidCount,
  invalidItems,
}: ExportPanelProps) => {
  // The download waiting on the warnings dialog, which is open while it is set.
  const [formatToConfirm, setFormatToConfirm] = useState<ExportFormat>();
  const status = describeStatus(isPreviewing, validCount, invalidCount);
  // While the preview is still checking, its warnings are out of date.
  const isDownloadDisabled =
    exportingFormat !== undefined ||
    isPreviewing ||
    validCount + invalidCount === 0;

  const requestExport = (format: ExportFormat) => {
    if (invalidItems.length > 0) {
      setFormatToConfirm(format);
      return;
    }

    onExport(format);
  };

  return (
    <div className={styles.panel}>
      {/* The visible status swaps between a line and the attention list, so a
          live region on either would be remounted, not updated, and never
          read. This hidden copy stays mounted, and as an <output> it is a
          status, so a screen reader reads each new value. */}
      <output className={styles.announcement}>{status.text}</output>

      {invalidItems.length > 0 ? (
        <AttentionList statusText={status.text} invalidItems={invalidItems} />
      ) : (
        <p className={`${styles.status} ${STATUS_CLASS_BY_TONE[status.tone]}`}>
          {status.tone !== "neutral" && (
            <span className={styles.statusIcon} aria-hidden="true">
              {status.tone === "ready" ? "✓" : "✗"}
            </span>
          )}
          {status.text}
        </p>
      )}

      {DOWNLOADS.map(({ format, label, variant }) => (
        <Button
          key={format}
          label={exportingFormat === format ? "Exporting..." : label}
          variant={variant}
          onClick={() => requestExport(format)}
          disabled={isDownloadDisabled}
        />
      ))}

      {formatToConfirm && (
        <WarningsDialog
          invalidItems={invalidItems}
          onConfirm={() => onExport(formatToConfirm)}
          onClose={() => setFormatToConfirm(undefined)}
        />
      )}

      {exportError && (
        <p className={styles.alert} role="alert">
          {exportError}
        </p>
      )}

      {exportFailures.length > 0 && (
        <div className={styles.alert} role="alert">
          <p>Export failed. These tokens failed:</p>
          <ul>
            {exportFailures.map((failure) => (
              <li key={failure.id}>
                {failure.label}: {failure.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
