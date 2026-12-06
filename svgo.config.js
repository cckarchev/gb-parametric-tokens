// parsePathData only reads M, L, H, V, C, S and Z, and silently drops anything
// else, so SVGO must not write arcs or quadratic curves.
const PARSEABLE_PATH_DATA = { makeArcs: false, convertToQ: false };

export default {
  multipass: true,
  plugins: [
    {
      name: "preset-default",
      params: {
        overrides: {
          convertPathData: PARSEABLE_PATH_DATA,
          // Keeps each icon's pathCount in manifest.json true.
          mergePaths: false,
        },
      },
    },
  ],
};
