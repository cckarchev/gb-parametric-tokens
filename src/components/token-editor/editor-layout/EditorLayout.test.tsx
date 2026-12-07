// @vitest-environment happy-dom
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EditorLayout } from "./EditorLayout";

const SCROLL_Y_PX = 700;

const clickToggle = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
};

describe("EditorLayout", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps what the panel holds while it is hidden", () => {
    render(
      <EditorLayout preview={<p>Preview</p>}>
        <input aria-label="Setting" />
      </EditorLayout>,
    );
    const setting = screen.getByLabelText("Setting");

    clickToggle("Hide settings panel");
    clickToggle("Show settings panel");

    expect(screen.getByLabelText("Setting")).toBe(setting);
  });

  it("goes back to the scroll position the panel was hidden at", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockReturnValue(undefined);
    vi.spyOn(window, "scrollY", "get").mockReturnValue(SCROLL_Y_PX);

    render(<EditorLayout preview={undefined}>Settings</EditorLayout>);
    clickToggle("Hide settings panel");
    expect(scrollTo).not.toHaveBeenCalled();

    clickToggle("Show settings panel");
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: SCROLL_Y_PX });
  });
});
