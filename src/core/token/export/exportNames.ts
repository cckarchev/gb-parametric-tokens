import type { TokenItem } from "../catalog/token-items/tokenItem";

const COMBINING_MARKS = /\p{M}/gu;
const APOSTROPHES = /['’]/g;
const UNSAFE_CHARACTERS = /[^A-Za-z0-9]+/g;
const EDGE_HYPHENS = /^-|-$/g;
const EMPTY_NAME_FALLBACK = "token";
const FIRST_REPEAT_NUMBER = 2;

// ASCII letters, digits and hyphens only, so the name is safe in any file
// system and slicer. Underscores are left for joining names.
export const toSafeName = (text: string): string => {
  const unaccented = text.normalize("NFD").replace(COMBINING_MARKS, "");
  const safeName = unaccented
    .replace(APOSTROPHES, "")
    .replace(UNSAFE_CHARACTERS, "-")
    .replace(EDGE_HYPHENS, "");

  return safeName === "" ? EMPTY_NAME_FALLBACK : safeName;
};

// One name per token, in order: "Group_Token-Name". Two labels can end up the
// same without their symbols, so repeats get a number. Case is ignored, as some
// file systems do.
export const buildExportNames = (
  items: Pick<TokenItem, "group" | "name">[],
): string[] => {
  const takenNames = new Set<string>();

  return items.map(({ group, name }) => {
    const nameParts = group === undefined ? [name] : [group, name];
    const baseName = nameParts.map(toSafeName).join("_");
    let exportName = baseName;
    let repeatNumber = FIRST_REPEAT_NUMBER;

    while (takenNames.has(exportName.toLowerCase())) {
      exportName = `${baseName}-${repeatNumber}`;
      repeatNumber++;
    }

    takenNames.add(exportName.toLowerCase());

    return exportName;
  });
};
