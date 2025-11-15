import { ScreenplayElementType } from "./screenplay-constants";

// Industry-standard screenplay page dimensions
export const PAGE_DIMENSIONS = {
  width: 8.5, // inches
  height: 11, // inches
  marginTop: 1, // inches
  marginBottom: 0.75, // inches
  marginLeft: 1.5, // inches
  marginRight: 1, // inches
};

// Calculate text area dimensions
export const TEXT_AREA = {
  width: PAGE_DIMENSIONS.width - PAGE_DIMENSIONS.marginLeft - PAGE_DIMENSIONS.marginRight, // 6 inches
  height: PAGE_DIMENSIONS.height - PAGE_DIMENSIONS.marginTop - PAGE_DIMENSIONS.marginBottom, // 9.25 inches
};

// Element positioning in character units (ch) from left margin
// Courier 12pt: 1 inch = 10 characters
export const ELEMENT_POSITIONS = {
  [ScreenplayElementType.SCENE_HEADING]: {
    marginLeft: 0, // Start at left margin (1.5" from page edge)
    width: 60, // Full width
    textTransform: 'uppercase' as const,
    fontWeight: 'bold' as const,
    textAlign: 'left' as const,
  },
  [ScreenplayElementType.ACTION]: {
    marginLeft: 0,
    width: 60,
    textTransform: 'none' as const,
    fontWeight: 'normal' as const,
    textAlign: 'left' as const,
  },
  [ScreenplayElementType.CHARACTER]: {
    marginLeft: 22, // 3.7" from page left (2.2" from text area left)
    width: 38,
    textTransform: 'uppercase' as const,
    fontWeight: 'semibold' as const,
    textAlign: 'left' as const,
  },
  [ScreenplayElementType.PARENTHETICAL]: {
    marginLeft: 16, // 3.1" from page left (1.6" from text area left)
    width: 25,
    textTransform: 'none' as const,
    fontWeight: 'normal' as const,
    textAlign: 'left' as const,
  },
  [ScreenplayElementType.DIALOGUE]: {
    marginLeft: 10, // 2.5" from page left (1.0" from text area left)
    width: 35, // 3.5" max width
    textTransform: 'none' as const,
    fontWeight: 'normal' as const,
    textAlign: 'left' as const,
  },
  [ScreenplayElementType.TRANSITION]: {
    marginLeft: 0,
    width: 60,
    textTransform: 'uppercase' as const,
    fontWeight: 'semibold' as const,
    textAlign: 'right' as const,
  },
  [ScreenplayElementType.SHOT]: {
    marginLeft: 0,
    width: 60,
    textTransform: 'uppercase' as const,
    fontWeight: 'normal' as const,
    textAlign: 'left' as const,
  },
  [ScreenplayElementType.DUAL_DIALOGUE]: {
    marginLeft: 0, // Special handling - uses flex layout
    width: 29, // Each column is ~2.9" (29 chars)
    textTransform: 'none' as const,
    fontWeight: 'normal' as const,
    textAlign: 'left' as const,
  },
};

// Line height for Courier 12pt (industry standard)
export const LINE_HEIGHT = 1; // Single-spaced lines
export const ELEMENT_SPACING = 1; // Lines between elements

// Convert inches to pixels (assuming 96 DPI screen)
export function inchesToPx(inches: number): number {
  return inches * 96;
}

// Convert character units to pixels (Courier 12pt)
export function chToPixels(chars: number): number {
  // Courier 12pt: 10 chars = 1 inch = 96px
  return chars * 9.6;
}

// Get CSS styles for element type
export function getElementStyles(type: ScreenplayElementType) {
  const position = ELEMENT_POSITIONS[type];
  
  return {
    marginLeft: `${position.marginLeft}ch`,
    maxWidth: `${position.width}ch`,
    textTransform: position.textTransform,
    fontWeight: position.fontWeight,
    textAlign: position.textAlign || 'left',
  };
}
