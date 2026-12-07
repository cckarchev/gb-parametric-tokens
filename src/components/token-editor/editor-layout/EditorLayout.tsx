import { type ReactNode, useId } from "react";

import styles from "./EditorLayout.module.css";
import { useCollapsiblePanel } from "./useCollapsiblePanel";

type EditorLayoutProps = {
  preview: ReactNode;
  children: ReactNode;
};

// The preview beside the settings panel, which a tab on the screen's right edge
// hides to give the preview the whole width.
export const EditorLayout = ({ preview, children }: EditorLayoutProps) => {
  const panelId = useId();
  const { isOpen, toggle } = useCollapsiblePanel();
  const toggleLabel = isOpen ? "Hide settings panel" : "Show settings panel";

  return (
    <div
      className={
        isOpen ? styles.layout : `${styles.layout} ${styles.collapsed}`
      }
    >
      <div className={styles.previewColumn}>{preview}</div>

      <button
        type="button"
        className={styles.toggle}
        aria-label={toggleLabel}
        aria-controls={panelId}
        title={toggleLabel}
        onClick={toggle}
      >
        <span className={styles.chevron} aria-hidden="true" />
      </button>

      {/* Hidden with CSS instead of unmounted, so its sections stay as they
          were. */}
      <div id={panelId} className={styles.formColumn}>
        {children}
      </div>
    </div>
  );
};
