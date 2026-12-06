import { NumberField } from "@/components/primitives/number-field/NumberField";
import { PercentField } from "@/components/primitives/PercentField";
import { DEFAULT_SHARED_CONFIG } from "@/core/token/catalog/token-items/defaultSharedConfig";

import { SectionPanel, type SectionProps } from "../section-panel/SectionPanel";
import { FontField } from "../shared/FontField";
import {
  CREST_SCALE_BOUNDS,
  INSET_BOUNDS,
  TEXT_SIZE_BOUNDS,
} from "../shared/fieldBounds";
import { ShapeEditor } from "../shared/ShapeEditor";
import { GoalInfluenceFields } from "./GoalInfluenceFields";

export const RingBadgeSection = ({ sharedConfig, onChange }: SectionProps) => {
  const { ringBadge, goalInfluence } = sharedConfig;

  const reset = () => {
    onChange({
      ...sharedConfig,
      goalInfluenceShape: DEFAULT_SHARED_CONFIG.goalInfluenceShape,
      ringBadge: DEFAULT_SHARED_CONFIG.ringBadge,
      goalInfluence: DEFAULT_SHARED_CONFIG.goalInfluence,
    });
  };

  return (
    <SectionPanel
      title="Goal Influence and ring badges"
      onReset={reset}
      note="Leave both Goal Influence texts empty to print only the crest, at its size without text."
    >
      <GoalInfluenceFields
        goalInfluence={goalInfluence}
        onChange={(nextGoalInfluence) =>
          onChange({ ...sharedConfig, goalInfluence: nextGoalInfluence })
        }
      />
      <ShapeEditor
        shape={sharedConfig.goalInfluenceShape}
        onChange={(goalInfluenceShape) =>
          onChange({ ...sharedConfig, goalInfluenceShape })
        }
      />
      <FontField
        fontId={ringBadge.fontId}
        onChange={(fontId) =>
          onChange({ ...sharedConfig, ringBadge: { ...ringBadge, fontId } })
        }
      />
      <NumberField
        label="Text size (mm)"
        value={ringBadge.textSizeMm}
        {...TEXT_SIZE_BOUNDS}
        onChange={(textSizeMm) =>
          onChange({ ...sharedConfig, ringBadge: { ...ringBadge, textSizeMm } })
        }
      />
      <NumberField
        label="Text inset from rim (mm)"
        value={ringBadge.textInsetMm}
        {...INSET_BOUNDS}
        onChange={(textInsetMm) =>
          onChange({
            ...sharedConfig,
            ringBadge: { ...ringBadge, textInsetMm },
          })
        }
      />
      <PercentField
        label="Crest size (%)"
        value={ringBadge.crestScale}
        {...CREST_SCALE_BOUNDS}
        onChange={(crestScale) =>
          onChange({ ...sharedConfig, ringBadge: { ...ringBadge, crestScale } })
        }
      />
    </SectionPanel>
  );
};
