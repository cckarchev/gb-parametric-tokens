import { describe, expect, it } from "vitest";

import type { Vec2 } from "../../types";
import type { CatalogGenericToken } from "../catalogTypes";
import { DEFAULT_SHARED_CONFIG } from "./defaultSharedConfig";
import { buildGenericTokenSpec } from "./genericTokenSpec";
import type { SharedConfig } from "./tokenItem";

const GUILD_ICON_ID = "Farmers";
const GUILD_ICON_SCALE = 1;
const CREST_SCALE = 0.8;
const MARKER_DIAMETER_MM = 30;

const config: SharedConfig = {
  ...DEFAULT_SHARED_CONFIG,
  discToken: { crestScale: CREST_SCALE },
  iconOverflowBehavior: "grow",
};

describe("buildGenericTokenSpec", () => {
  it("follows the shared disc and overflow settings by default", () => {
    const spec = buildGenericTokenSpec(
      { name: "Harvest Influence" },
      GUILD_ICON_ID,
      GUILD_ICON_SCALE,
      config,
    );

    expect(spec.shape).toEqual(config.discShape);
    expect(spec.icons[0].iconId).toBe(GUILD_ICON_ID);
    expect(spec.icons[0].scale).toBeCloseTo(CREST_SCALE);
    expect(spec.icons[0].overflowBehavior).toBe("grow");
  });

  it("keeps a marker at its own diameter, shrinking its icon instead of growing the disc", () => {
    const spec = buildGenericTokenSpec(
      { name: "Harvest Marker", diameterMm: MARKER_DIAMETER_MM },
      GUILD_ICON_ID,
      GUILD_ICON_SCALE,
      config,
    );

    expect(spec.shape).toEqual({
      type: "disc",
      diameterMm: MARKER_DIAMETER_MM,
    });
    expect(spec.icons[0].overflowBehavior).toBe("shrink");
  });

  it("applies the token's own icon scale on top of the shared one", () => {
    const iconScale = 0.5;
    const spec = buildGenericTokenSpec(
      { name: "Harvest Influence", iconId: "harvest", iconScale },
      GUILD_ICON_ID,
      GUILD_ICON_SCALE,
      config,
    );

    expect(spec.icons[0].scale).toBeCloseTo(CREST_SCALE * iconScale);
  });

  it("passes the token's icon offset on to its icon", () => {
    const iconOffsetMm: Vec2 = [1, 2];
    const spec = buildGenericTokenSpec(
      { name: "Log Pile Marker", iconId: "log-pile", iconOffsetMm },
      GUILD_ICON_ID,
      GUILD_ICON_SCALE,
      config,
    );

    expect(spec.icons[0].offsetMm).toEqual(iconOffsetMm);
  });
});

describe("buildGenericTokenSpec marker ring", () => {
  const ring = { ringEnabled: true, ringInsetMm: 1, ringWidthMm: 2 };
  const marker = { name: "Trap Marker", diameterMm: MARKER_DIAMETER_MM };

  const buildWithRing = (generic: CatalogGenericToken, ringEnabled: boolean) =>
    buildGenericTokenSpec(generic, GUILD_ICON_ID, GUILD_ICON_SCALE, {
      ...config,
      marker: { ...ring, ringEnabled },
    });

  it("is on by default", () => {
    expect(DEFAULT_SHARED_CONFIG.marker.ringEnabled).toBe(true);
  });

  it("draws the ring in from the marker's rim and keeps the icon inside it", () => {
    const spec = buildWithRing(marker, true);
    const centerlineRadiusMm = 13;
    const ringInnerDiameterMm = 24;

    expect(spec.decorations).toEqual([
      {
        type: "ring",
        radiusMm: centerlineRadiusMm,
        widthMm: ring.ringWidthMm,
        colorGroup: "text",
      },
    ]);
    expect(spec.icons[0].limitDiameterMm).toBeLessThan(ringInnerDiameterMm);
  });

  it("leaves the marker plain when the ring is off", () => {
    const spec = buildWithRing(marker, false);

    expect(spec.decorations).toEqual([]);
    expect(spec.icons[0].limitDiameterMm).toBeUndefined();
  });

  it("never rings a token that isn't a marker", () => {
    const spec = buildWithRing({ name: "Beer Token" }, true);

    expect(spec.decorations).toEqual([]);
  });
});
