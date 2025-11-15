import { Users, Plus, MessageSquare, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CharacterListSkeleton } from "./character-list-skeleton";
import { useCharacters } from "@/lib/character-context";

interface CharacterManagerProps {
  onCharacterClick?: (characterId: string) => void;
  onCharacterAdd?: () => void;
}

export function CharacterManager({ 
  onCharacterClick,
  onCharacterAdd,
}: CharacterManagerProps) {
  const { characters, isLoading } = useCharacters();
  
  if (isLoading) {
    return <CharacterListSkeleton />;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatName = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">Character Manager</h3>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="h-7 px-2"
          onClick={onCharacterAdd}
          data-testid="button-add-character"
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="space-y-2">
        {characters.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No characters yet</p>
            <p className="text-xs mt-1">Add character elements to your screenplay</p>
          </div>
        ) : (
          characters.map((character) => (
            <Card
              key={character.id}
              className="p-3 cursor-pointer hover-elevate transition-colors"
              onClick={() => onCharacterClick?.(character.id)}
              data-testid={`character-card-${character.id}`}
            >
              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                    {getInitials(character.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="font-semibold text-sm truncate" data-testid={`text-character-name-${character.id}`}>
                      {formatName(character.name)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1.5 text-muted-foreground" data-testid={`text-scenes-${character.id}`}>
                      <div className="h-5 w-5 rounded-full bg-violet-500/10 flex items-center justify-center">
                        <Film className="h-3 w-3 text-violet-600 dark:text-violet-400" />
                      </div>
                      <span>{character.scenesAppeared} scenes</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted-foreground" data-testid={`text-dialogue-${character.id}`}>
                      <div className="h-5 w-5 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <MessageSquare className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span>{character.dialogueCount} lines</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
