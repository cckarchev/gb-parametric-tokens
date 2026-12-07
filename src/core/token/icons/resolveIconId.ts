import type { ManifestEntry } from "./iconManifest";

export const resolveIconId = (
  iconId: string,
  manifest: ManifestEntry[],
  fallbackId: string,
): string => {
  const isKnown = manifest.some((entry) => entry.id === iconId);

  return isKnown ? iconId : fallbackId;
};
