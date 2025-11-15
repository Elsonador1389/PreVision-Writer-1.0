import type { ScreenplayElement } from '@shared/schema';

interface DualDialogueRendererProps {
  leftElement: ScreenplayElement;
  rightElement: ScreenplayElement;
  leftCharacter?: ScreenplayElement;
  rightCharacter?: ScreenplayElement;
}

export function DualDialogueRenderer({
  leftElement,
  rightElement,
  leftCharacter,
  rightCharacter
}: DualDialogueRendererProps) {
  return (
    <div className="dual-dialogue-container flex gap-4 my-4" data-testid="dual-dialogue">
      {/* Left Column */}
      <div className="flex-1 max-w-[48%]">
        {leftCharacter && (
          <div className="text-center font-mono uppercase mb-1">
            {leftCharacter.content}
          </div>
        )}
        <div className="font-mono text-sm leading-relaxed pl-8 pr-4">
          {leftElement.content}
        </div>
      </div>

      {/* Separator */}
      <div className="w-px bg-border"></div>

      {/* Right Column */}
      <div className="flex-1 max-w-[48%]">
        {rightCharacter && (
          <div className="text-center font-mono uppercase mb-1">
            {rightCharacter.content}
          </div>
        )}
        <div className="font-mono text-sm leading-relaxed pl-8 pr-4">
          {rightElement.content}
        </div>
      </div>
    </div>
  );
}
