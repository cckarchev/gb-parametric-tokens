import { useState } from "react";

import type { ExportFailureItem } from "@/browser/tokenWorker";
import { Button } from "@/components/primitives/button/Button";
import type { ExportFormat } from "@/core/token/export/exportFormat";

import type { InvalidPreviewItem } from "./AttentionGroups";
import styles from "./ExportPanel.module.css";
import { ExportStatus } from "./ExportStatus";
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
      <ExportStatus
        isPreviewing={isPreviewing}
        validCount={validCount}
        invalidCount={invalidCount}
        invalidItems={invalidItems}
      />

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
