import { NumberField } from "@/components/primitives/number-field/NumberField";
import type { RimRingTuning } from "@/core/token/catalog/token-items/tokenItem";

import { INSET_BOUNDS, RING_WIDTH_BOUNDS } from "./fieldBounds";

type RimRingFieldsProps = {
  ring: RimRingTuning;
  disabled?: boolean;
  onChange: (changes: Partial<RimRingTuning>) => void;
};

export const RimRingFields = ({
  ring,
  disabled,
  onChange,
}: RimRingFieldsProps) => (
  <>
    <NumberField
      label="Ring inset from rim (mm)"
      value={ring.ringInsetMm}
      {...INSET_BOUNDS}
      disabled={disabled}
      onChange={(ringInsetMm) => onChange({ ringInsetMm })}
    />
    <NumberField
      label="Ring width (mm)"
      value={ring.ringWidthMm}
      {...RING_WIDTH_BOUNDS}
      disabled={disabled}
      onChange={(ringWidthMm) => onChange({ ringWidthMm })}
    />
  </>
);
