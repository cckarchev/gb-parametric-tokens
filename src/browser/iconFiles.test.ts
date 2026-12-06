import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { extractPathData } from "@/core/token/svg/extractPathData";

// Arcs and quadratic curves, which parsePathData silently drops.
const UNSUPPORTED_COMMAND_PATTERN = /[AQT]/i;

describe("icon files", () => {
  it.each(globSync("public/icons/**/*.svg"))(
    "%s only uses path commands the parser reads",
    (iconPath) => {
      const pathData = extractPathData(readFileSync(iconPath, "utf8"));

      expect(pathData).not.toHaveLength(0);
      expect(pathData.join("")).not.toMatch(UNSUPPORTED_COMMAND_PATTERN);
    },
  );
});
