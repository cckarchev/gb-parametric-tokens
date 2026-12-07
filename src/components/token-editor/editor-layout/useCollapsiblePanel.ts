import { useLayoutEffect, useRef, useState } from "react";

type CollapsiblePanel = { isOpen: boolean; toggle: () => void };

// Hiding the panel shortens the page, which loses the scroll position. Showing
// it again goes back to where the user was.
export const useCollapsiblePanel = (): CollapsiblePanel => {
  const [isOpen, setIsOpen] = useState(true);
  const scrollToRestoreRef = useRef<number>(undefined);

  useLayoutEffect(() => {
    if (!isOpen || scrollToRestoreRef.current === undefined) {
      return;
    }

    window.scrollTo({ top: scrollToRestoreRef.current });
    scrollToRestoreRef.current = undefined;
  }, [isOpen]);

  const toggle = () => {
    if (isOpen) {
      scrollToRestoreRef.current = window.scrollY;
    }

    setIsOpen(!isOpen);
  };

  return { isOpen, toggle };
};
