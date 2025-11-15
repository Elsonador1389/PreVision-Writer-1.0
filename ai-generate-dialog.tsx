import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Sparkles } from "lucide-react";
import { aiService, type AIGenerationType } from "@/lib/ai-service";
import { useToast } from "@/hooks/use-toast";

interface AIGenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: AIGenerationType;
  onGenerated: (content: string) => void;
}

const DIALOG_TITLES: Record<AIGenerationType, string> = {
  suggestion: 'AI Suggestion',
  scene: 'Generate Scene',
  dialogue: 'Generate Dialogue',
  character: 'Create Character',
  full_script: 'Generate Full Screenplay',
  action: 'Generate Action',
  continuity: 'Check Continuity',
};

const DIALOG_DESCRIPTIONS: Record<AIGenerationType, string> = {
  suggestion: 'Enter context for AI suggestion',
  scene: 'Describe the scene you want AI to generate',
  dialogue: 'Describe the dialogue and context',
  character: 'Describe the character you want to create',
  full_script: 'Describe the story or theme of the screenplay',
  action: 'Describe the action you want to add',
  continuity: 'Enter text to check continuity',
};

const PLACEHOLDERS: Record<AIGenerationType, string> = {
  suggestion: 'e.g. "Sarah is too passive in this scene..."',
  scene: 'e.g. "Romantic scene in a coffee shop, two characters meet for the first time..."',
  dialogue: 'e.g. "Character needs to reject an offer but doesn\'t want to hurt..."',
  character: 'e.g. "Detective with a secret past, middle-aged, cynical..."',
  full_script: 'e.g. "Short drama about friendship tested during a crisis..."',
  action: 'e.g. "Character slowly enters a dark room, nervously looking around..."',
  continuity: 'Paste text section to check...',
};

export function AIGenerateDialog({
  open,
  onOpenChange,
  type,
  onGenerated,
}: AIGenerateDialogProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Error",
        description: "Please enter a description or context",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedContent('');

    try {
      await aiService.generateStream(
        { type, prompt: prompt.trim() },
        (chunk) => {
          setGeneratedContent(prev => prev + chunk);
        }
      );

      toast({
        title: "Successfully generated!",
        description: "AI has generated content. Review and accept.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error during generation",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAccept = () => {
    if (generatedContent) {
      onGenerated(generatedContent);
      setPrompt('');
      setGeneratedContent('');
      onOpenChange(false);
    }
  };

  const handleClose = () => {
    setPrompt('');
    setGeneratedContent('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {DIALOG_TITLES[type]}
          </DialogTitle>
          <DialogDescription>{DIALOG_DESCRIPTIONS[type]}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-auto">
          <div className="space-y-2">
            <Label htmlFor="prompt">Your Request</Label>
            <Textarea
              id="prompt"
              placeholder={PLACEHOLDERS[type]}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-[100px]"
              disabled={isGenerating}
              data-testid="input-ai-prompt"
            />
          </div>

          {generatedContent && (
            <div className="space-y-2">
              <Label>Generated Content</Label>
              <div className="p-4 rounded-md border bg-card">
                <pre className="whitespace-pre-wrap font-screenplay text-sm">
                  {generatedContent}
                </pre>
              </div>
            </div>
          )}

          {isGenerating && (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Generating...</span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isGenerating}>
            Cancel
          </Button>
          {!generatedContent ? (
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              data-testid="button-generate"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate
                </>
              )}
            </Button>
          ) : (
            <Button onClick={handleAccept} data-testid="button-accept-generated">
              Accept
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
