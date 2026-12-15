# Markiss Character Pack 2.0

Final consolidated artwork package for MarkissLabStudio (Three.js + Canvas + GSAP). Only Markiss is included.

## Contents

88 primary animation PNGs, 12 supplementary animation PNGs, 5 reference files. All animation PNGs are RGBA with transparency.

- `assets/characters/markiss/` — character assets; 10 top-level thematic directories.
- `manifest.json` — actual paths relative to the character root, dimensions, SHA-256, source metadata, provisional pivots.
- `docs/stages/` — original stage README/manifest and path maps (historical metadata).

## Integration

1. Copy the character folder into the studio, keeping paths. Load the root manifest and map sprite IDs to actual paths.
2. Select either modular frontal torso/coat or a baked torso view, not both. Use `body/torso_base.png` as an alternate modular base.
3. Select full-head expressions or independent facial controls, not both without masks.
4. Construct a chain from `tail_seg_01` (base) to `tail_seg_06` (tip); attach child pivot to preceding child joint, behind torso. Animate rotations with GSAP and verify seams. The full-tail poses are alternate sprites, not layers of the chain.
5. Calibrate pixel pivots, screen/anatomical sides, scale, and layering in the actual rig. For Three.js convert top-left pixel anchors to bottom-left UV if required.

## Known limitations

- User approved stages 01–09; approval is artistic, not runtime verification.
- Stage 05: use revised upperarms (160x144); older rejected high-resolution sleeves excluded. Five non-front torso views contain baked-in sleeves; do not combine with separate sleeve/coat layers. Use supplementary torso_base for modular frontal coat.
- Side conventions are not globally uniform: head/torso directions and Stage 05 shoulders/forearms use screen direction; Stage 02, earlier base and stages 07–08 use anatomical side. Revised upperarms names retained as delivered; inspect mapping before attaching.
- Stage 07 corrected body registered from approved replacement to original 660x710 canvas. The replacement includes visible lapels; collar layer can duplicate lapels if animated. Hidden cloth and 3D views are unavailable.
- Stage 09 approved segments are primary; older revised full-tail poses are optional alternatives. Segments extracted individually from approved image without upscaling. Six pieces have provisional interior pivots; overlaps and texture transitions require testing.
- Do not combine full-head expressions with independent face overlays unless masked; clean base head without face elements was not supplied.
- Artwork dimensions differ between stages. Native pixels, not a universal rig scale. Calibrate all anchors and joint overlaps in MarkissLabStudio. Original stage manifests under docs/stages are historical and may contain old paths/dimensions; use root manifest for actual inventory.
