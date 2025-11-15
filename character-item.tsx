import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion, useReducedMotion } from "framer-motion";
import type { Character } from "@shared/schema";

interface CharacterItemProps {
  character: Character;
  isActive?: boolean;
  onClick?: () => void;
}

export function CharacterItem({ character, isActive, onClick }: CharacterItemProps) {
  const shouldReduceMotion = useReducedMotion();
  
  const initials = character.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.button
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.25, ease: "easeOut" }}
      whileHover={shouldReduceMotion ? {} : { scale: 1.02 }}
      whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
      className={`w-full flex items-center gap-3 p-3 rounded-lg hover-elevate active-elevate-2 smooth-transition ${
        isActive ? "bg-primary/10 border border-primary/30" : "border border-transparent"
      }`}
      onClick={onClick}
      data-testid={`button-character-${character.id}`}
    >
      <Avatar className="h-9 w-9 ring-2 ring-background">
        <AvatarFallback className="text-xs font-semibold bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 text-left min-w-0">
        <p className="font-semibold text-sm truncate">{character.name}</p>
        <p className="text-xs text-muted-foreground">
          {character.scenesAppeared} scenes • {character.dialogueCount} lines
        </p>
      </div>
      <Badge variant="secondary" className="text-xs font-mono">
        {character.dialogueCount}
      </Badge>
    </motion.button>
  );
}
