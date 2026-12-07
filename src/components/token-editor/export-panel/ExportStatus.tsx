import type { InvalidPreviewItem } from "./AttentionGroups";
import { AttentionList } from "./AttentionList";
import styles from "./ExportPanel.module.css";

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

type ExportStatusProps = {
  isPreviewing: boolean;
  validCount: number;
  invalidCount: number;
  invalidItems: InvalidPreviewItem[];
};

export const ExportStatus = ({
  isPreviewing,
  validCount,
  invalidCount,
  invalidItems,
}: ExportStatusProps) => {
  const status = describeStatus(isPreviewing, validCount, invalidCount);

  return (
    <>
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
    </>
  );
};
