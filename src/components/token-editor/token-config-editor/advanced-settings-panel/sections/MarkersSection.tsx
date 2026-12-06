import { CheckboxField } from "@/components/primitives/checkbox-field/CheckboxField";
import { NumberField } from "@/components/primitives/number-field/NumberField";
import { DEFAULT_SHARED_CONFIG } from "@/core/token/catalog/token-items/defaultSharedConfig";
import type { MarkerTuning } from "@/core/token/catalog/token-items/tokenItem";

import { SectionPanel, type SectionProps } from "./section-panel/SectionPanel";
import { INSET_BOUNDS, RING_WIDTH_BOUNDS } from "./shared/fieldBounds";

export const MarkersSection = ({ sharedConfig, onChange }: SectionProps) => {
  const { marker } = sharedConfig;

  const updateMarker = (changes: Partial<MarkerTuning>) => {
    onChange({ ...sharedConfig, marker: { ...marker, ...changes } });
  };

  return (
    <SectionPanel
      title="Pitch markers"
      onReset={() => updateMarker(DEFAULT_SHARED_CONFIG.marker)}
      note="The 30mm and 40mm markers. Their icon shrinks if needed to stay inside the ring."
    >
      <CheckboxField
        label="Ring around the icon"
        checked={marker.ringEnabled}
        onChange={(ringEnabled) => updateMarker({ ringEnabled })}
      />
      <NumberField
        label="Ring inset from rim (mm)"
        value={marker.ringInsetMm}
        {...INSET_BOUNDS}
        disabled={!marker.ringEnabled}
        onChange={(ringInsetMm) => updateMarker({ ringInsetMm })}
      />
      <NumberField
        label="Ring width (mm)"
        value={marker.ringWidthMm}
        {...RING_WIDTH_BOUNDS}
        disabled={!marker.ringEnabled}
        onChange={(ringWidthMm) => updateMarker({ ringWidthMm })}
      />
    </SectionPanel>
  );
};
