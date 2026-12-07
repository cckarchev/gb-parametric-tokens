import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./loadFont", () => ({
  loadCatalogFont: vi.fn(async (fontId: string | undefined) => ({
    loadedFontId: fontId,
  })),
}));
vi.mock("./loadIconManifest", () => ({
  loadIconManifest: vi.fn().mockResolvedValue([]),
}));
vi.mock("@/core/token/relief/computeReliefComponents", () => ({
  computeReliefComponents: vi.fn(),
}));
vi.mock("@/core/token/preview/computeBaseOutlineContours", () => ({
  computeBaseOutlineContours: vi.fn(),
}));
vi.mock("@/core/token/buildTokenParts", () => ({ buildTokenParts: vi.fn() }));
vi.mock("@/core/token/mesh/tiltForSupports", () => ({
  tiltForSupports: vi.fn(),
}));
vi.mock("@/core/token/geometry/computePlateLayout", () => ({
  computePlateLayout: vi.fn(),
}));
vi.mock("@/core/token/export/three-mf/combinedModel", () => ({
  buildCombinedThreeMfModel: vi.fn(),
}));
vi.mock("@/core/token/export/three-mf/archive", () => ({
  buildThreeMfArchive: vi.fn(),
}));
vi.mock("@/core/token/export/stl/archive", () => ({
  buildStlArchive: vi.fn(),
}));

vi.stubGlobal("self", { postMessage: vi.fn() });

const { handleExport, handlePreview } = await import("./tokenWorker");
const { computeReliefComponents } = await import(
  "@/core/token/relief/computeReliefComponents"
);
const { computeBaseOutlineContours } = await import(
  "@/core/token/preview/computeBaseOutlineContours"
);
const { buildTokenParts } = await import("@/core/token/buildTokenParts");
const { tiltForSupports } = await import("@/core/token/mesh/tiltForSupports");
const { computePlateLayout } = await import(
  "@/core/token/geometry/computePlateLayout"
);
const { buildCombinedThreeMfModel } = await import(
  "@/core/token/export/three-mf/combinedModel"
);
const { buildThreeMfArchive } = await import(
  "@/core/token/export/three-mf/archive"
);
const { buildStlArchive } = await import("@/core/token/export/stl/archive");

import type { TokenItem } from "@/core/token/catalog/token-items/tokenItem";
import type { TokenPart } from "@/core/token/mesh/tokenPart";
import { arcSpec, discSpec } from "@/core/token/testSpecs";
import { DEFAULT_DISPLAY_FONT_ID } from "@/core/token/text/fontCatalog";
import type { ColorGroupSpec, Vec2 } from "@/core/token/types";

import type { ExportRequest, PreviewRequest } from "./tokenWorker";

const colorGroups: ColorGroupSpec[] = [
  { id: "base", name: "Base", color: "#2B2B2B" },
];

const FAKE_MODEL = { modelXml: "<model/>", prusaModelConfigXml: "<config/>" };

const FAKE_PART_HALF_SIZE_MM = 12.5;
const FAKE_PART_HEIGHT_MM = 3;
const FAKE_PART_BOX = {
  min: [-FAKE_PART_HALF_SIZE_MM, -FAKE_PART_HALF_SIZE_MM, 0],
  max: [FAKE_PART_HALF_SIZE_MM, FAKE_PART_HALF_SIZE_MM, FAKE_PART_HEIGHT_MM],
};
// The flat footprint computePartsBounds reads off FAKE_PART_BOX.
const FAKE_PART_BOUNDS_MM = {
  min: [-FAKE_PART_HALF_SIZE_MM, -FAKE_PART_HALF_SIZE_MM],
  max: [FAKE_PART_HALF_SIZE_MM, FAKE_PART_HALF_SIZE_MM],
};

const fakePart = (status: string): TokenPart =>
  ({
    colorGroupId: "base",
    manifold: { status: () => status, boundingBox: () => FAKE_PART_BOX },
  }) as unknown as TokenPart;

beforeEach(() => {
  vi.mocked(computeReliefComponents).mockReset();
  vi.mocked(computeBaseOutlineContours).mockReset();
  vi.mocked(buildTokenParts).mockReset();
  vi.mocked(tiltForSupports).mockReset();
  vi.mocked(computePlateLayout).mockReset();
  vi.mocked(buildCombinedThreeMfModel).mockReset();
  vi.mocked(buildThreeMfArchive).mockReset();
  vi.mocked(buildStlArchive).mockReset();
});

describe("resource loading", () => {
  it("tries loading the icon manifest again after a failed attempt instead of failing every later request", async () => {
    // A fresh module, so the resources the other tests already loaded aren't
    // cached here.
    vi.resetModules();

    const freshWorker = await import("./tokenWorker");
    const { loadIconManifest } = await import("./loadIconManifest");
    const emptyRequest: PreviewRequest = {
      kind: "preview",
      requestId: 1,
      items: [],
    };

    vi.mocked(loadIconManifest).mockRejectedValueOnce(
      new Error("Failed to load: Not Found"),
    );

    await expect(freshWorker.handlePreview(emptyRequest)).rejects.toThrow(
      "Not Found",
    );
    await expect(
      freshWorker.handlePreview(emptyRequest),
    ).resolves.toMatchObject({
      results: [],
    });
  });
});

type ReliefResult = Awaited<ReturnType<typeof computeReliefComponents>>;

// A token whose relief is clean: nothing to warn about, nothing blocking its
// export.
const CLEAN_RELIEF: ReliefResult = {
  reliefComponents: [],
  warnings: [],
  valid: true,
  componentFailures: [],
};

const TOKEN_A: TokenItem = {
  id: "a",
  label: "Token A",
  name: "Token A",
  spec: discSpec,
  copies: 1,
};

const exportRequest = (items: TokenItem[]): ExportRequest => ({
  kind: "export",
  requestId: 1,
  format: "threeMf",
  items,
  colorGroups,
  tiltForSupports: false,
});

// Two preview fixtures: a grouped token that passes with a warning, and an
// ungrouped one whose text is too thin.
const GROUPED_WARNED_PREVIEW = {
  item: {
    id: "a",
    label: "Tapper: Token A",
    group: "Tapper",
    name: "Token A",
    spec: discSpec,
    copies: 13,
  },
  relief: {
    ...CLEAN_RELIEF,
    reliefComponents: [
      { source: { kind: "decoration" as const }, contours: [[[0, 0]]] },
    ],
    warnings: ["warn-a"],
  } satisfies ReliefResult,
  baseContours: [[[-1, -1]]] satisfies Vec2[][],
};
const THIN_TEXT_PREVIEW = {
  item: {
    id: "b",
    label: "Token B",
    name: "Token B",
    spec: discSpec,
    copies: 1,
  },
  relief: {
    ...CLEAN_RELIEF,
    reliefComponents: [
      { source: { kind: "decoration" as const }, contours: [[[1, 1]]] },
    ],
    valid: false,
    componentFailures: [
      {
        kind: "stroke-width" as const,
        source: { kind: "text" as const, text: "Token B" },
        vanishedFeatureCount: 1,
        featureCount: 1,
      },
    ],
  } satisfies ReliefResult,
  baseContours: [[[-2, -2]]] satisfies Vec2[][],
};

type PreviewFixture = typeof GROUPED_WARNED_PREVIEW | typeof THIN_TEXT_PREVIEW;

// The preview result a fixture's token should come back as.
const previewResult = (
  { item, relief, baseContours }: PreviewFixture,
  reason: string,
) => ({
  id: item.id,
  label: item.label,
  group: "group" in item ? item.group : undefined,
  name: item.name,
  shape: discSpec.shape,
  baseContours,
  reliefComponents: relief.reliefComponents,
  warnings: relief.warnings,
  copies: item.copies,
  valid: relief.valid,
  reason,
});

describe("handlePreview", () => {
  it("lays out each token in its own font", async () => {
    vi.mocked(computeReliefComponents).mockResolvedValue(CLEAN_RELIEF);
    vi.mocked(computeBaseOutlineContours).mockResolvedValue([]);

    const items: TokenItem[] = [
      {
        id: "default",
        label: "Default",
        name: "Default",
        spec: discSpec,
        copies: 1,
      },
      {
        id: "display",
        label: "Display",
        name: "Display",
        spec: { ...discSpec, fontId: DEFAULT_DISPLAY_FONT_ID },
        copies: 1,
      },
    ];

    await handlePreview({ kind: "preview", requestId: 1, items });

    const fontsUsed = vi
      .mocked(computeReliefComponents)
      .mock.calls.map((call) => call[1]);

    expect(fontsUsed).toEqual([
      { loadedFontId: undefined },
      { loadedFontId: DEFAULT_DISPLAY_FONT_ID },
    ]);
  });

  it("returns one result per item, with its outline, relief, warnings and failure reason", async () => {
    vi.mocked(computeReliefComponents)
      .mockResolvedValueOnce(GROUPED_WARNED_PREVIEW.relief)
      .mockResolvedValueOnce(THIN_TEXT_PREVIEW.relief);
    vi.mocked(computeBaseOutlineContours)
      .mockResolvedValueOnce(GROUPED_WARNED_PREVIEW.baseContours)
      .mockResolvedValueOnce(THIN_TEXT_PREVIEW.baseContours as Vec2[][]);

    const request: PreviewRequest = {
      kind: "preview",
      requestId: 7,
      items: [GROUPED_WARNED_PREVIEW.item, THIN_TEXT_PREVIEW.item],
    };

    const response = await handlePreview(request);

    expect(response.requestId).toBe(request.requestId);
    expect(response.results).toEqual([
      previewResult(GROUPED_WARNED_PREVIEW, ""),
      previewResult(
        THIN_TEXT_PREVIEW,
        "1 of 1 detail too thin to print at this size.",
      ),
    ]);
  });
});

describe("handleExport failures", () => {
  it("still exports a token that needs attention", async () => {
    vi.mocked(computeReliefComponents).mockResolvedValue({
      ...CLEAN_RELIEF,
      valid: false,
      componentFailures: [
        {
          kind: "stroke-width",
          source: { kind: "icon", iconId: "Brewers" },
          vanishedFeatureCount: 1,
          featureCount: 2,
        },
      ],
    });
    vi.mocked(buildTokenParts).mockResolvedValue([fakePart("NoError")]);
    vi.mocked(computePlateLayout).mockReturnValue([[[0, 0]]]);
    vi.mocked(buildCombinedThreeMfModel).mockReturnValue(FAKE_MODEL);
    vi.mocked(buildThreeMfArchive).mockReturnValue(new Uint8Array([1]));

    const response = await handleExport(exportRequest([TOKEN_A]));

    expect(response.status).toBe("ok");
  });

  it("collects a failure for a part with a non-NoError manifold status", async () => {
    vi.mocked(computeReliefComponents).mockResolvedValue(CLEAN_RELIEF);
    vi.mocked(buildTokenParts).mockResolvedValue([fakePart("Error")]);

    const response = await handleExport(exportRequest([TOKEN_A]));

    expect(response.status).toBe("failed");
    if (response.status === "failed") {
      expect(response.failures).toEqual([
        { id: "a", label: "Token A", reason: "Invalid mesh (status: Error)." },
      ]);
    }
  });
});

describe("handleExport plate", () => {
  const discItem: TokenItem = { ...TOKEN_A, id: "disc-a", label: "Disc A" };
  const arcItem: TokenItem = {
    id: "arc-a",
    label: "Arc A",
    name: "Arc A",
    spec: arcSpec,
    copies: 2,
  };

  it("lays out and combines the plate when every item is valid", async () => {
    const discPart = fakePart("NoError");
    const arcPart = fakePart("NoError");
    const discOffsets: Vec2[] = [[0, 0]];
    const arcOffsets: Vec2[] = [
      [0, 0],
      [10, 0],
    ];
    const archive = new TextEncoder().encode("3mf archive");

    vi.mocked(computeReliefComponents).mockResolvedValue(CLEAN_RELIEF);
    vi.mocked(buildTokenParts)
      .mockResolvedValueOnce([discPart])
      .mockResolvedValueOnce([arcPart]);
    vi.mocked(computePlateLayout).mockReturnValue([discOffsets, arcOffsets]);
    vi.mocked(buildCombinedThreeMfModel).mockReturnValue(FAKE_MODEL);
    vi.mocked(buildThreeMfArchive).mockReturnValue(archive);

    const request = exportRequest([discItem, arcItem]);
    const response = await handleExport(request);

    expect(computePlateLayout).toHaveBeenCalledWith(
      [
        { shapeType: "disc", boundsMm: FAKE_PART_BOUNDS_MM, copies: 1 },
        {
          shapeType: "arc",
          boundsMm: FAKE_PART_BOUNDS_MM,
          copies: arcItem.copies,
        },
      ],
      10,
    );
    expect(buildCombinedThreeMfModel).toHaveBeenCalledWith(
      [
        { name: "Token-A", parts: [discPart], offsets: discOffsets },
        { name: "Arc-A", parts: [arcPart], offsets: arcOffsets },
      ],
      colorGroups,
    );
    expect(buildThreeMfArchive).toHaveBeenCalledWith("<model/>", "<config/>");
    expect(response).toEqual({
      kind: "export",
      requestId: request.requestId,
      status: "ok",
      archive,
    });
  });
});

describe("handleExport STL zip", () => {
  it("packs each token once, with its safe name, copies and relief style", async () => {
    const part = fakePart("NoError");
    const archive = new Uint8Array([1]);
    const item: TokenItem = {
      ...TOKEN_A,
      group: "Tapper",
      name: "Commanding Aura",
      copies: 3,
    };

    vi.mocked(computeReliefComponents).mockResolvedValue(CLEAN_RELIEF);
    vi.mocked(buildTokenParts).mockResolvedValue([part]);
    vi.mocked(buildStlArchive).mockReturnValue(archive);

    const response = await handleExport({
      ...exportRequest([item]),
      format: "stlZip",
    });

    expect(buildStlArchive).toHaveBeenCalledWith([
      {
        name: "Tapper_Commanding-Aura",
        parts: [part],
        copies: item.copies,
        relief: discSpec.style.relief,
      },
    ]);
    expect(buildThreeMfArchive).not.toHaveBeenCalled();
    expect(response).toMatchObject({ status: "ok", archive });
  });
});

describe("handleExport tilt", () => {
  const exportTilted = async (printProfileId: string) => {
    const flatPart = fakePart("NoError");
    const tiltedPart = fakePart("NoError");

    vi.mocked(computeReliefComponents).mockResolvedValue(CLEAN_RELIEF);
    vi.mocked(buildTokenParts).mockResolvedValue([flatPart]);
    vi.mocked(tiltForSupports).mockReturnValue([tiltedPart]);
    vi.mocked(computePlateLayout).mockReturnValue([[[0, 0]]]);
    vi.mocked(buildCombinedThreeMfModel).mockReturnValue(FAKE_MODEL);
    vi.mocked(buildThreeMfArchive).mockReturnValue(new Uint8Array([1]));

    const item = { ...TOKEN_A, spec: { ...discSpec, printProfileId } };

    await handleExport({ ...exportRequest([item]), tiltForSupports: true });

    const [exportedItems] = vi.mocked(buildCombinedThreeMfModel).mock.calls[0];

    return { exportedPart: exportedItems[0].parts[0], flatPart, tiltedPart };
  };

  it("tilts a resin token", async () => {
    const { exportedPart, tiltedPart } = await exportTilted("resin");

    expect(exportedPart).toBe(tiltedPart);
  });

  it("leaves an FDM token flat", async () => {
    const { exportedPart, flatPart } = await exportTilted("fdm-04");

    expect(exportedPart).toBe(flatPart);
  });
});
