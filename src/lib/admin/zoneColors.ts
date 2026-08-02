/** Validated against the dark surface (#121215) with scripts/validate_palette.js — see
 * dataviz skill. Darkened gold/emerald steps so all four clear the dark-mode lightness band;
 * the CVD floor sits in the 6-8 "legal with secondary encoding" band, so every zone also
 * carries a direct label (name + %), never color alone. Shared across every dashboard widget
 * that visualizes zones so a given zone renders the same color everywhere on the page. */
export const ZONE_COLORS = ['#7c3aed', '#ff2d78', '#b8790f', '#059669'];
