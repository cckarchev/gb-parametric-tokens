import { AttentionGroups, type InvalidPreviewItem } from "./AttentionGroups";
import styles from "./ExportPanel.module.css";

type AttentionListProps = {
  statusText: string;
  invalidItems: InvalidPreviewItem[];
};

export const AttentionList = ({
  statusText,
  invalidItems,
}: AttentionListProps) => (
  <details className={styles.attentionBox}>
    <summary
      className={`${styles.status} ${styles.statusAttention} ${styles.attentionSummary}`}
    >
      <span className={styles.statusIcon} aria-hidden="true">
        ✗
      </span>
      <span className={styles.attentionSummaryText}>{statusText}</span>
      <span className={styles.attentionChevron} aria-hidden="true" />
    </summary>
    <AttentionGroups invalidItems={invalidItems} />
  </details>
);
