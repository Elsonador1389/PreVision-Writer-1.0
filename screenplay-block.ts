import { ScreenplayElementType } from "./screenplay-constants";

export interface ScreenplayBlock {
  id: string;
  type: ScreenplayElementType;
  content: string;
  pageIndex: number;
  dualDialoguePosition?: 'left' | 'right';
  dualDialogueGroupId?: string;
}

export interface ScreenplayPage {
  pageNumber: number;
  blocks: ScreenplayBlock[];
}

// Helper to create a new block
export function createBlock(
  type: ScreenplayElementType,
  content: string = '',
  pageIndex: number = 0
): ScreenplayBlock {
  return {
    id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    content,
    pageIndex,
  };
}

// Helper to create a dual dialogue pair
export function createDualDialogueBlocks(
  leftCharacter: string,
  leftDialogue: string,
  rightCharacter: string,
  rightDialogue: string,
  pageIndex: number = 0
): ScreenplayBlock[] {
  const groupId = `dual-${Date.now()}`;
  
  return [
    {
      ...createBlock(ScreenplayElementType.CHARACTER, leftCharacter, pageIndex),
      dualDialoguePosition: 'left',
      dualDialogueGroupId: groupId,
    },
    {
      ...createBlock(ScreenplayElementType.DIALOGUE, leftDialogue, pageIndex),
      dualDialoguePosition: 'left',
      dualDialogueGroupId: groupId,
    },
    {
      ...createBlock(ScreenplayElementType.CHARACTER, rightCharacter, pageIndex),
      dualDialoguePosition: 'right',
      dualDialogueGroupId: groupId,
    },
    {
      ...createBlock(ScreenplayElementType.DIALOGUE, rightDialogue, pageIndex),
      dualDialoguePosition: 'right',
      dualDialogueGroupId: groupId,
    },
  ];
}
