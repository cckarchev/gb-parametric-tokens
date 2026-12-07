import { describe, expect, it } from "vitest";

import {
  describeComponentFailure,
  describeVanishedDetailCount,
} from "./componentFailure";

describe("describeComponentFailure", () => {
  it("names the failing text line by its own content, pluralized", () => {
    const message = describeComponentFailure({
      kind: "stroke-width",
      source: { kind: "text", text: "Thousand Cuts" },
      vanishedFeatureCount: 2,
      featureCount: 5,
    });

    expect(message).toBe(
      'Text "Thousand Cuts": 2 of 5 details too thin to print at this size.',
    );
  });

  it("names the failing icon by its own id", () => {
    const message = describeComponentFailure({
      kind: "stroke-width",
      source: { kind: "icon", iconId: "axe" },
      vanishedFeatureCount: 1,
      featureCount: 3,
    });

    expect(message).toBe(
      'Icon "axe": 1 of 3 details too thin to print at this size.',
    );
  });

  it("names a failing decoration generically, since it has no id or text of its own", () => {
    const message = describeComponentFailure({
      kind: "stroke-width",
      source: { kind: "decoration" },
      vanishedFeatureCount: 1,
      featureCount: 1,
    });

    expect(message).toBe(
      "Decoration: 1 of 1 detail too thin to print at this size.",
    );
  });

  it("uses the singular for a single detail", () => {
    const message = describeComponentFailure({
      kind: "stroke-width",
      source: { kind: "text", text: "L" },
      vanishedFeatureCount: 1,
      featureCount: 1,
    });

    expect(message).toBe(
      'Text "L": 1 of 1 detail too thin to print at this size.',
    );
  });

  it("names the failing icon by its own id when it overflows its target circle", () => {
    const message = describeComponentFailure({
      kind: "icon-overflow",
      source: { kind: "icon", iconId: "cooks" },
    });

    expect(message).toBe(
      'Icon "cooks": extends past its circle and nothing corrects it. See "Icons that overflow their circle".',
    );
  });
});

describe("describeComponentFailure, layout failures", () => {
  it("names the text that runs past the token's edge", () => {
    const message = describeComponentFailure({
      kind: "outside-footprint",
      source: { kind: "text", text: "Smoke Bomb" },
    });

    expect(message).toBe('Text "Smoke Bomb": runs past the token\'s edge.');
  });

  it("names the text that was cut short", () => {
    const message = describeComponentFailure({
      kind: "truncated-text",
      source: { kind: "text", text: "Smoke Bomb" },
    });

    expect(message).toBe('Text "Smoke Bomb": cut short to fit.');
  });

  it("names both the crest and the text it overlaps", () => {
    const message = describeComponentFailure({
      kind: "crest-over-text",
      source: { kind: "icon", iconId: "Brewers" },
      textSource: { kind: "text", text: "Goal" },
    });

    expect(message).toBe('Icon "Brewers" overlaps Text "Goal".');
  });

  it("explains a broken outline without naming a component", () => {
    const message = describeComponentFailure({
      kind: "broken-footprint",
      pieceCount: 2,
    });

    expect(message).toBe(
      "The token's outline came out empty or in separate pieces: check its shape settings.",
    );
  });
});

describe("describeVanishedDetailCount", () => {
  it("gives just the count, with no source label: for when the caller already names the source", () => {
    const message = describeVanishedDetailCount({
      vanishedFeatureCount: 2,
      featureCount: 5,
    });

    expect(message).toBe("2 of 5 details too thin to print at this size.");
  });

  it("uses the singular for a single detail", () => {
    const message = describeVanishedDetailCount({
      vanishedFeatureCount: 1,
      featureCount: 1,
    });

    expect(message).toBe("1 of 1 detail too thin to print at this size.");
  });
});
