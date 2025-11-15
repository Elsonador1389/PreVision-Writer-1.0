import { useState } from "react";
import { MessageSquare, Volume2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useScreenplay } from "@/lib/screenplay-context";
import { useToast } from "@/hooks/use-toast";
import { aiService } from "@/lib/ai-service";

export function DialogueToolsPanel() {
  const { elements } = useScreenplay();
  const { toast } = useToast();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [voiceConsistency, setVoiceConsistency] = useState<{
    character: string;
    score: number;
    issues: string[];
  }[] | null>(null);

  const dialogueElements = elements.filter(el => el.type === 'dialogue' || el.type === 'character');
  const totalDialogue = elements.filter(el => el.type === 'dialogue').length;

  // Extract characters and their dialogue
  const characterDialogueMap = new Map<string, string[]>();
  let currentCharacter = '';
  
  elements.forEach(el => {
    if (el.type === 'character') {
      currentCharacter = el.content;
    } else if (el.type === 'dialogue' && currentCharacter) {
      const existing = characterDialogueMap.get(currentCharacter) || [];
      characterDialogueMap.set(currentCharacter, [...existing, el.content]);
    }
  });

  const characters = Array.from(characterDialogueMap.keys());

  // Dialogue pacing analysis
  const analyzePacing = () => {
    const dialogueLengths: number[] = [];
    elements.forEach(el => {
      if (el.type === 'dialogue') {
        dialogueLengths.push(el.content.length);
      }
    });

    // Always return object, even when 0 (show 0/0/0 stats)
    if (dialogueLengths.length === 0) {
      return {
        avgLength: 0,
        shortLines: 0,
        mediumLines: 0,
        longLines: 0,
        total: 0,
      };
    }

    const avgLength = dialogueLengths.reduce((a, b) => a + b, 0) / dialogueLengths.length;
    const shortLines = dialogueLengths.filter(l => l < 50).length;
    const mediumLines = dialogueLengths.filter(l => l >= 50 && l < 150).length;
    const longLines = dialogueLengths.filter(l => l >= 150).length;

    return {
      avgLength: Math.round(avgLength),
      shortLines,
      mediumLines,
      longLines,
      total: dialogueLengths.length,
    };
  };

  const pacingData = analyzePacing();

  // Voice consistency checker using AI service
  const checkVoiceConsistency = async () => {
    setIsAnalyzing(true);
    
    try {
      const results: { character: string; score: number; issues: string[] }[] = [];
      
      for (const [character, dialogue] of Array.from(characterDialogueMap.entries())) {
        if (dialogue.length < 2) {
          results.push({
            character,
            score: 100,
            issues: ['Not enough dialogue to analyze (need 2+ lines)'],
          });
          continue;
        }

        // Use AI to analyze voice consistency
        const prompt = `Analyze the following dialogue lines for the character "${character}" and identify any inconsistencies in voice, tone, or speaking patterns:

${dialogue.slice(0, 10).map((line, i) => `${i + 1}. "${line}"`).join('\n')}

Provide a brief analysis focusing on:
1. Consistency of vocabulary and word choice
2. Tone and formality level
3. Sentence structure patterns
4. Any notable inconsistencies

Keep response under 100 words.`;

        const analysis = await aiService.generate({ type: 'suggestion', prompt, context: dialogue.join(' ') });
        
        // Parse AI response to extract issues
        const issues: string[] = [];
        const lowerAnalysis = analysis.toLowerCase();
        
        if (lowerAnalysis.includes('inconsistent') || lowerAnalysis.includes('varies')) {
          issues.push(analysis.split('.')[0]);
        }
        if (lowerAnalysis.includes('formal') && lowerAnalysis.includes('informal')) {
          issues.push('Mixed formality levels detected');
        }
        
        // Score based on AI findings
        const score = issues.length === 0 ? 95 : Math.max(60, 90 - (issues.length * 15));
        
        results.push({ 
          character, 
          score, 
          issues: issues.length > 0 ? issues : ['Voice appears consistent across dialogue'] 
        });
      }

      setVoiceConsistency(results);
      toast({
        title: "AI Analysis Complete",
        description: `Analyzed ${results.length} characters using AI`,
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Could not analyze character voices. Check AI service.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Read-aloud feature using Web Speech API
  const readAloud = () => {
    if (!('speechSynthesis' in window)) {
      toast({
        title: "Not Supported",
        description: "Text-to-speech is not supported in this browser",
        variant: "destructive",
      });
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Get all dialogue lines
    const dialogueText: string[] = [];
    let currentChar = '';
    
    elements.forEach(el => {
      if (el.type === 'character') {
        currentChar = el.content;
      } else if (el.type === 'dialogue' && currentChar) {
        dialogueText.push(`${currentChar}: ${el.content}`);
      }
    });

    if (dialogueText.length === 0) {
      toast({
        title: "No Dialogue",
        description: "No dialogue found to read aloud",
        variant: "destructive",
      });
      return;
    }

    // Read dialogue line by line
    const fullText = dialogueText.join('. ');
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    window.speechSynthesis.speak(utterance);
    
    toast({
      title: "Reading Dialogue",
      description: `Reading ${dialogueText.length} lines`,
    });
  };

  const stopReading = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      toast({
        title: "Stopped",
        description: "Stopped reading dialogue",
      });
    }
  };

  // Always show statistics, even if 0

  return (
    <div className="space-y-4 p-4">
      {/* Dialogue Statistics */}
      <div>
        <h4 className="text-xs font-semibold mb-2">Dialogue Statistics</h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Total Lines</span>
            <span className="font-semibold" data-testid="text-dialogue-count">{totalDialogue}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Characters</span>
            <span className="font-semibold" data-testid="text-character-count">{characters.length}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Pacing Analysis */}
      {pacingData && (
        <>
          <div>
            <h4 className="text-xs font-semibold mb-2">Pacing Analysis</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Avg. Length</span>
                <span className="font-semibold">{pacingData.avgLength} chars</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Short (&lt;50)</span>
                  <Badge variant="outline" className="h-5 text-xs">{pacingData.shortLines}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Medium (50-150)</span>
                  <Badge variant="outline" className="h-5 text-xs">{pacingData.mediumLines}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Long (&gt;150)</span>
                  <Badge variant="outline" className="h-5 text-xs">{pacingData.longLines}</Badge>
                </div>
              </div>
            </div>
          </div>

          <Separator />
        </>
      )}

      {/* Voice Consistency Checker */}
      <div>
        <h4 className="text-xs font-semibold mb-2">Voice Consistency</h4>
        <Button
          size="sm"
          variant="outline"
          className="w-full"
          onClick={checkVoiceConsistency}
          disabled={isAnalyzing || characters.length === 0}
          data-testid="button-check-voice-consistency"
        >
          <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
          {isAnalyzing ? "Analyzing with AI..." : "Analyze with AI"}
        </Button>

        {voiceConsistency && (
          <div className="mt-3 space-y-2">
            {voiceConsistency.map((result) => (
              <Card key={result.character} className="p-2">
                <div className="flex items-start justify-between mb-1">
                  <span className="text-xs font-semibold">{result.character}</span>
                  <Badge 
                    variant={result.score >= 80 ? "default" : "destructive"}
                    className="h-5 text-xs"
                  >
                    {result.score}%
                  </Badge>
                </div>
                <div className="space-y-1">
                  {result.issues.map((issue, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      {result.score >= 80 ? (
                        <CheckCircle2 className="h-3 w-3 mt-0.5 flex-shrink-0 text-emerald-600" />
                      ) : (
                        <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0 text-amber-600" />
                      )}
                      <span>{issue}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Read Aloud */}
      <div>
        <h4 className="text-xs font-semibold mb-2">Read Aloud</h4>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={readAloud}
            data-testid="button-read-aloud"
          >
            <Volume2 className="h-3.5 w-3.5 mr-1.5" />
            Play
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={stopReading}
            data-testid="button-stop-reading"
          >
            Stop
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Listen to all dialogue with character names
        </p>
      </div>
    </div>
  );
}
