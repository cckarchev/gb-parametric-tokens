import { CheckboxField } from "@/components/primitives/checkbox-field/CheckboxField";
import { PercentField } from "@/components/primitives/PercentField";
import { TextField } from "@/components/primitives/text-field/TextField";
import type { GoalInfluenceTuning } from "@/core/token/catalog/token-items/tokenItem";

import { CREST_SCALE_BOUNDS } from "../shared/fieldBounds";

// About half the default badge's circle in ordinary text. Two lines of nothing
// but wide letters can still meet.
const MAX_LINE_LENGTH = 16;

type GoalInfluenceFieldsProps = {
  goalInfluence: GoalInfluenceTuning;
  onChange: (goalInfluence: GoalInfluenceTuning) => void;
};

export const GoalInfluenceFields = ({
  goalInfluence,
  onChange,
}: GoalInfluenceFieldsProps) => (
  <>
    <CheckboxField
      label="Goal Influence text"
      checked={goalInfluence.textEnabled}
      onChange={(textEnabled) => onChange({ ...goalInfluence, textEnabled })}
    />
    <TextField
      label="Goal Influence top text"
      value={goalInfluence.topText}
      maxLength={MAX_LINE_LENGTH}
      disabled={!goalInfluence.textEnabled}
      onChange={(topText) => onChange({ ...goalInfluence, topText })}
    />
    <TextField
      label="Goal Influence bottom text"
      value={goalInfluence.bottomText}
      maxLength={MAX_LINE_LENGTH}
      disabled={!goalInfluence.textEnabled}
      onChange={(bottomText) => onChange({ ...goalInfluence, bottomText })}
    />
    <PercentField
      label="Goal Influence crest size without text (%)"
      value={goalInfluence.noTextCrestScale}
      {...CREST_SCALE_BOUNDS}
      onChange={(noTextCrestScale) =>
        onChange({ ...goalInfluence, noTextCrestScale })
      }
    />
  </>
);
