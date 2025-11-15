import { useState, useMemo } from "react";
import { Sparkles, Check, X, Wand2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, useReducedMotion } from "framer-motion";
import { AIGenerateDialog } from "./ai-generate-dialog";
import { useScreenplay } from "@/lib/screenplay-context";
import type { AISuggestion } from "@shared/schema";
import type { AIGenerationType } from "@/lib/ai-service";

const SUGGESTION_COLORS = {
  dialogue: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
  continuity: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  character: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
  plot: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20",
};

interface AIPanelProps {
  suggestions?: AISuggestion[];
  onContentGenerated?: (content: string, type: AIGenerationType) => void;
}

export function AIPanel({ suggestions: propSuggestions, onContentGenerated }: AIPanelProps) {
  const shouldReduceMotion = useReducedMotion();
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [generateType, setGenerateType] = useState<AIGenerationType>('scene');
  const { elements } = useScreenplay();
  
  // Generate suggestions from screenplay elements
  const derivedSuggestions = useMemo<AISuggestion[]>(() => {
    if (elements.length === 0) return [];

    const generated: AISuggestion[] = [];

    // Check for short dialogues (may need more depth)
    const dialogues = elements.filter(el => el.type === 'dialogue');
    if (dialogues.length > 0) {
      const shortDialogues = dialogues.filter(d => d.content.length < 20);
      if (shortDialogues.length > 3) {
        generated.push({
          id: 'suggestion-dialogue-short',
          type: 'dialogue',
          content: 'You have several short dialogue lines. Consider adding more depth or subtext to character interactions.',
          context: `${shortDialogues.length} short dialogues detected`,
        });
      }
    }

    // Check for action-heavy sections (may need balance)
    const actions = elements.filter(el => el.type === 'action');
    if (actions.length > dialogues.length * 2) {
      generated.push({
        id: 'suggestion-plot-balance',
        type: 'plot',
        content: 'Your screenplay is action-heavy. Consider adding more dialogue to balance character development.',
        context: `${actions.length} actions vs ${dialogues.length} dialogues`,
      });
    }

    // Check for scenes without headings
    const scenes = elements.filter(el => el.type === 'scene_heading');
    if (scenes.length === 0 && elements.length > 5) {
      generated.push({
        id: 'suggestion-continuity-headings',
        type: 'continuity',
        content: 'No scene headings detected. Add INT. or EXT. scene headings to establish location and time.',
        context: `${elements.length} elements without scene structure`,
      });
    }

    return generated;
  }, [elements]);

  const suggestions = propSuggestions || derivedSuggestions;

  const handleOpenGenerate = (type: AIGenerationType) => {
    setGenerateType(type);
    setShowGenerateDialog(true);
  };

  const handleGenerated = (content: string) => {
    console.log('AI Generated content:', content);
    if (onContentGenerated) {
      onContentGenerated(content, generateType);
    }
  };

  return (
    <>
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">AI Assistant</h3>
            <p className="text-xs text-muted-foreground">Completely free powered by Puter</p>
          </div>
        </div>

        {/* AI Generation options */}
        <Card className="p-4 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
          <div className="flex items-center gap-2 mb-3">
            <Wand2 className="h-4 w-4 text-primary" />
            <h4 className="font-semibold text-sm">AI Generation</h4>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-auto py-2 px-3 flex flex-col items-start gap-1"
              onClick={() => handleOpenGenerate('scene')}
              data-testid="button-ai-generate-scene"
            >
              <span className="font-medium text-xs">Scene</span>
              <span className="text-xs text-muted-foreground">Generate full scene</span>
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              className="h-auto py-2 px-3 flex flex-col items-start gap-1"
              onClick={() => handleOpenGenerate('dialogue')}
              data-testid="button-ai-generate-dialogue"
            >
              <span className="font-medium text-xs">Dialogue</span>
              <span className="text-xs text-muted-foreground">Create conversation</span>
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              className="h-auto py-2 px-3 flex flex-col items-start gap-1"
              onClick={() => handleOpenGenerate('character')}
              data-testid="button-ai-generate-character"
            >
              <span className="font-medium text-xs">Character</span>
              <span className="text-xs text-muted-foreground">Create character</span>
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              className="h-auto py-2 px-3 flex flex-col items-start gap-1"
              onClick={() => handleOpenGenerate('full_script')}
              data-testid="button-ai-generate-script"
            >
              <span className="font-medium text-xs">Screenplay</span>
              <span className="text-xs text-muted-foreground">Full screenplay</span>
            </Button>
          </div>
        </Card>

        {/* AI Suggestions */}
        <div>
          <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide mb-2">
            Suggestions
          </h4>
          
          {suggestions.length === 0 ? (
            <Card className="p-4">
              <p className="text-sm text-muted-foreground text-center">
                {elements.length === 0 
                  ? "Start writing to receive AI suggestions" 
                  : "No suggestions at this time. Keep writing!"}
              </p>
            </Card>
          ) : (
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <motion.div
                  key={suggestion.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3, delay: index * 0.1 }}
                >
                  <Card 
                    className={`p-3 border ${SUGGESTION_COLORS[suggestion.type]}`}
                    data-testid={`card-suggestion-${suggestion.id}`}
                  >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className={`text-xs ${SUGGESTION_COLORS[suggestion.type]}`}
                      >
                        {suggestion.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{suggestion.context}</span>
                    </div>
                    <p className="text-sm leading-relaxed">{suggestion.content}</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        className="flex-1 h-8"
                        onClick={() => console.log("Accept suggestion:", suggestion.id)}
                        data-testid={`button-accept-${suggestion.id}`}
                      >
                        <Check className="h-3 w-3 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 h-8"
                        onClick={() => console.log("Dismiss suggestion:", suggestion.id)}
                        data-testid={`button-dismiss-${suggestion.id}`}
                      >
                        <X className="h-3 w-3 mr-1" />
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AIGenerateDialog
        open={showGenerateDialog}
        onOpenChange={setShowGenerateDialog}
        type={generateType}
        onGenerated={handleGenerated}
      />
    </>
  );
}
