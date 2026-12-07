import { CheckboxField } from "@/components/primitives/checkbox-field/CheckboxField";
import { DEFAULT_SHARED_CONFIG } from "@/core/token/catalog/token-items/defaultSharedConfig";
import type { MarkerTuning } from "@/core/token/catalog/token-items/tokenItem";

import { SectionPanel, type SectionProps } from "./section-panel/SectionPanel";
import { RimRingFields } from "./shared/RimRingFields";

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
      <RimRingFields
        ring={marker}
        disabled={!marker.ringEnabled}
        onChange={updateMarker}
      />
    </SectionPanel>
  );
};
