export enum ScreenplayElementType {
  ACTION = 'ACTION',
  SCENE_HEADING = 'SCENE_HEADING',
  CHARACTER = 'CHARACTER',
  DIALOGUE = 'DIALOGUE',
  PARENTHETICAL = 'PARENTHETICAL',
  TRANSITION = 'TRANSITION',
  SHOT = 'SHOT',
  DUAL_DIALOGUE = 'DUAL_DIALOGUE',
}

export interface LineMetadata {
  type: ScreenplayElementType;
  lineNumber: number;
  pendingNextType?: ScreenplayElementType;
  dualDialoguePosition?: 'left' | 'right';
}

// Industry-standard screenplay formatting (in spaces, approximating inches)
// Standard screenplay uses Courier 12pt where 10 chars = 1 inch
export const SCREENPLAY_INDENTS = {
  [ScreenplayElementType.SCENE_HEADING]: 0,
  [ScreenplayElementType.ACTION]: 0,
  [ScreenplayElementType.CHARACTER]: 20, // 3.7" from left
  [ScreenplayElementType.DIALOGUE]: 10, // 2.5" from left
  [ScreenplayElementType.PARENTHETICAL]: 15, // 3.1" from left
  [ScreenplayElementType.TRANSITION]: 45, // Right-aligned at 6"
  [ScreenplayElementType.SHOT]: 0,
  [ScreenplayElementType.DUAL_DIALOGUE]: 5, // Special handling
};

// Auto-advance rules: what happens when you press Enter after each type
export const NEXT_ELEMENT_RULES: Record<ScreenplayElementType, ScreenplayElementType> = {
  [ScreenplayElementType.SCENE_HEADING]: ScreenplayElementType.ACTION,
  [ScreenplayElementType.ACTION]: ScreenplayElementType.ACTION,
  [ScreenplayElementType.CHARACTER]: ScreenplayElementType.DIALOGUE,
  [ScreenplayElementType.DIALOGUE]: ScreenplayElementType.ACTION,
  [ScreenplayElementType.PARENTHETICAL]: ScreenplayElementType.DIALOGUE,
  [ScreenplayElementType.TRANSITION]: ScreenplayElementType.ACTION,
  [ScreenplayElementType.SHOT]: ScreenplayElementType.ACTION,
  [ScreenplayElementType.DUAL_DIALOGUE]: ScreenplayElementType.ACTION,
};

// Display labels for context menu
export const ELEMENT_TYPE_LABELS: Record<ScreenplayElementType, string> = {
  [ScreenplayElementType.SCENE_HEADING]: 'Scene Heading',
  [ScreenplayElementType.ACTION]: 'Action',
  [ScreenplayElementType.CHARACTER]: 'Character',
  [ScreenplayElementType.DIALOGUE]: 'Dialogue',
  [ScreenplayElementType.PARENTHETICAL]: 'Parenthetical',
  [ScreenplayElementType.TRANSITION]: 'Transition',
  [ScreenplayElementType.SHOT]: 'Shot',
  [ScreenplayElementType.DUAL_DIALOGUE]: 'Dual Dialogue',
};
