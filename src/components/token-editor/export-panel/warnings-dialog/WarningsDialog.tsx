import { useEffect, useId, useRef } from "react";

import { Button } from "@/components/primitives/button/Button";

import { AttentionGroups, type InvalidPreviewItem } from "../AttentionGroups";
import styles from "./WarningsDialog.module.css";

type WarningsDialogProps = {
  invalidItems: InvalidPreviewItem[];
  onConfirm: () => void;
  // However it closes: confirmed, cancelled or Escape.
  onClose: () => void;
};

// Open for as long as it is mounted. The buttons close the native dialog, which
// returns the focus to the download button, and only then is it unmounted.
export const WarningsDialog = ({
  invalidItems,
  onConfirm,
  onClose,
}: WarningsDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    // Strict mode runs effects twice, and an open dialog can't be opened again.
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const close = () => {
    dialogRef.current?.close();
  };

  const confirm = () => {
    close();
    onConfirm();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <h2 id={titleId} className={styles.title}>
        Some tokens need attention
      </h2>
      <p className={styles.note}>
        You can still download them, but these details may print wrong.
      </p>
      <div className={styles.list}>
        <AttentionGroups invalidItems={invalidItems} />
      </div>
      <div className={styles.actions}>
        <Button label="Cancel" onClick={close} />
        <Button label="Download anyway" variant="primary" onClick={confirm} />
      </div>
    </dialog>
  );
};
