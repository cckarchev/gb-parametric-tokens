// @vitest-environment happy-dom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TextField } from "./TextField";

describe("TextField", () => {
  it("shows its value and reports an edit, including clearing it", () => {
    const onChange = vi.fn();

    render(<TextField label="Top text" value="Goal" onChange={onChange} />);

    const input = screen.getByLabelText("Top text");

    expect(input).toHaveValue("Goal");

    fireEvent.change(input, { target: { value: "" } });

    expect(onChange).toHaveBeenCalledWith("");
  });
});
