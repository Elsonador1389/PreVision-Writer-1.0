import type { ScreenplayElement } from "@shared/schema";

export interface ScreenplayStats {
  sceneCount: number;
  pageCount: number;
  wordCount: number;
  runtime: number;
  actBreakdown: {
    act1Pages: number;
    act2Pages: number;
    act3Pages: number;
  };
  moodMetrics: {
    dramaticTension: number;
    suspense: number;
    actionRatio: number;
    dialogueRatio: number;
  };
}

export function analyzeScreenplay(elements: ScreenplayElement[]): ScreenplayStats {
  // Safety check for empty screenplay
  if (elements.length === 0) {
    return {
      sceneCount: 0,
      pageCount: 0,
      wordCount: 0,
      runtime: 0,
      actBreakdown: { act1Pages: 0, act2Pages: 0, act3Pages: 0 },
      moodMetrics: { dramaticTension: 0, suspense: 0, actionRatio: 0, dialogueRatio: 0 }
    };
  }
  
  // Count scenes
  const sceneCount = elements.filter(el => el.type === 'scene_heading').length;
  
  // Count words
  const wordCount = elements.reduce((sum, el) => {
    const words = el.content.split(/\s+/).filter(w => w.length > 0);
    return sum + words.length;
  }, 0);
  
  // Estimate pages (roughly 250 words per page for screenplay)
  const pageCount = Math.max(1, Math.ceil(wordCount / 250));
  
  // Estimate runtime (1 minute per page)
  const runtime = pageCount;
  
  // Act breakdown (rough estimates: Act I = 25%, Act II = 50%, Act III = 25%)
  const act1Pages = Math.round(pageCount * 0.25);
  const act2Pages = Math.round(pageCount * 0.50);
  const act3Pages = pageCount - act1Pages - act2Pages;
  
  // Count element types for mood analysis
  const actionElements = elements.filter(el => el.type === 'action').length;
  const dialogueElements = elements.filter(el => el.type === 'dialogue').length;
  const totalContent = actionElements + dialogueElements || 1;
  
  const actionRatio = Math.round((actionElements / totalContent) * 100);
  const dialogueRatio = Math.round((dialogueElements / totalContent) * 100);
  
  // Simple heuristics for mood (can be enhanced with AI later)
  const dramaticTension = Math.min(100, sceneCount * 3 + dialogueRatio);
  const suspense = Math.min(100, actionRatio + sceneCount * 2);
  
  return {
    sceneCount,
    pageCount,
    wordCount,
    runtime,
    actBreakdown: {
      act1Pages,
      act2Pages,
      act3Pages
    },
    moodMetrics: {
      dramaticTension,
      suspense,
      actionRatio,
      dialogueRatio
    }
  };
}

export function determineOverallTone(elements: ScreenplayElement[]): string {
  const sceneHeadings = elements.filter(el => el.type === 'scene_heading');
  const actions = elements.filter(el => el.type === 'action');
  
  // Simple keyword detection for tone
  const allText = [...sceneHeadings, ...actions]
    .map(el => el.content.toLowerCase())
    .join(' ');
  
  const darkKeywords = ['dark', 'night', 'shadow', 'blood', 'death', 'fear', 'horror'];
  const lightKeywords = ['bright', 'happy', 'smile', 'laugh', 'joy', 'love', 'hope'];
  const actionKeywords = ['run', 'chase', 'fight', 'explode', 'crash', 'shoot'];
  
  const darkScore = darkKeywords.filter(kw => allText.includes(kw)).length;
  const lightScore = lightKeywords.filter(kw => allText.includes(kw)).length;
  const actionScore = actionKeywords.filter(kw => allText.includes(kw)).length;
  
  if (actionScore > 3) return 'Action Thriller';
  if (darkScore > lightScore && darkScore > 2) return 'Dark Drama';
  if (lightScore > darkScore && lightScore > 2) return 'Comedy Drama';
  return 'Drama';
}
