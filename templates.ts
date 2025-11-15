import type { ScreenplayElement, TemplateFormat } from "@shared/schema";

export interface Template {
  id: string;
  name: string;
  description: string;
  elements: ScreenplayElement[];
  format: TemplateFormat;
}

export const standardFilm: TemplateFormat = {
  id: "standard-film",
  name: "Standard Film Format",
  defaultElementCycle: ["scene_heading", "action", "character", "dialogue", "parenthetical", "transition"],
  autoCapitalize: { sceneHeading: true, character: true },
  preferredRatios: { dialogue: 45, action: 55 }
};

const tvPilot: TemplateFormat = {
  id: "tv-pilot",
  name: "TV Pilot Format",
  defaultElementCycle: ["scene_heading", "action", "character", "dialogue", "parenthetical", "transition"],
  autoCapitalize: { sceneHeading: true, character: true },
  preferredRatios: { dialogue: 50, action: 50 }
};

const shortForm: TemplateFormat = {
  id: "short-form",
  name: "Short Film Format",
  defaultElementCycle: ["scene_heading", "action", "character", "dialogue", "parenthetical", "transition"],
  autoCapitalize: { sceneHeading: true, character: true },
  preferredRatios: { dialogue: 40, action: 60 }
};

const actionHeavy: TemplateFormat = {
  id: "action-heavy",
  name: "Action-Heavy Format",
  defaultElementCycle: ["scene_heading", "action", "shot", "character", "dialogue", "parenthetical", "transition"],
  autoCapitalize: { sceneHeading: true, character: true },
  preferredRatios: { dialogue: 25, action: 75 }
};

const dialogueHeavy: TemplateFormat = {
  id: "dialogue-heavy",
  name: "Dialogue-Heavy Format",
  defaultElementCycle: ["character", "dialogue", "parenthetical", "action", "scene_heading", "transition"],
  autoCapitalize: { sceneHeading: true, character: true },
  preferredRatios: { dialogue: 70, action: 30 }
};

export const SCREENPLAY_TEMPLATES: Template[] = [
  {
    id: "blank",
    name: "Blank Screenplay",
    description: "Start with a clean slate",
    elements: [],
    format: standardFilm,
  },
  {
    id: "film-basic",
    name: "Film - Basic Structure",
    description: "Classic three-act structure template",
    format: standardFilm,
    elements: [
      { id: "1", type: "scene_heading", content: "INT. APARTMENT - MORNING" },
      { id: "2", type: "action", content: "A quiet morning. Sunlight filters through the curtains." },
      { id: "3", type: "character", content: "PROTAGONIST" },
      { id: "4", type: "dialogue", content: "Today's the day everything changes." },
      { id: "5", type: "scene_heading", content: "EXT. CITY STREET - DAY" },
      { id: "6", type: "action", content: "The bustling city comes alive with energy." },
    ],
  },
  {
    id: "tv-pilot",
    name: "TV Pilot - Episode 1",
    description: "Television pilot episode structure",
    format: tvPilot,
    elements: [
      { id: "1", type: "scene_heading", content: "TEASER" },
      { id: "2", type: "scene_heading", content: "INT. COFFEE SHOP - DAY" },
      { id: "3", type: "action", content: "A cozy neighborhood coffee shop. Morning rush." },
      { id: "4", type: "character", content: "LEAD CHARACTER" },
      { id: "5", type: "dialogue", content: "I'll take the usual." },
      { id: "6", type: "scene_heading", content: "ACT ONE" },
      { id: "7", type: "scene_heading", content: "INT. OFFICE - DAY" },
      { id: "8", type: "action", content: "A modern office space. Phones ringing, people working." },
    ],
  },
  {
    id: "short-film",
    name: "Short Film (5-10 min)",
    description: "Compact short film structure",
    format: shortForm,
    elements: [
      { id: "1", type: "scene_heading", content: "EXT. PARK - DAY" },
      { id: "2", type: "action", content: "A beautiful park on a sunny afternoon." },
      { id: "3", type: "character", content: "ALEX" },
      { id: "4", type: "dialogue", content: "This is where it all began." },
      { id: "5", type: "scene_heading", content: "FLASHBACK - EXT. SAME PARK - YEARS EARLIER" },
      { id: "6", type: "action", content: "The same park, but different. Younger, more vibrant." },
    ],
  },
  {
    id: "action-sequence",
    name: "Action Sequence Template",
    description: "Fast-paced action scene structure",
    format: actionHeavy,
    elements: [
      { id: "1", type: "scene_heading", content: "EXT. ROOFTOP - NIGHT" },
      { id: "2", type: "action", content: "Rain pours down. Thunder rumbles." },
      { id: "3", type: "character", content: "HERO" },
      { id: "4", type: "dialogue", content: "It ends tonight." },
      { id: "5", type: "action", content: "HERO leaps from the rooftop, grabbing onto a zip line." },
      { id: "6", type: "shot", content: "AERIAL SHOT" },
      { id: "7", type: "action", content: "The city spreads out below, lights twinkling in the rain." },
      { id: "8", type: "transition", content: "CUT TO:" },
      { id: "9", type: "scene_heading", content: "INT. WAREHOUSE - CONTINUOUS" },
      { id: "10", type: "action", content: "HERO crashes through a skylight, rolling to a landing." },
    ],
  },
  {
    id: "dialogue-heavy",
    name: "Dialogue-Heavy Scene",
    description: "Character-driven conversation template",
    format: dialogueHeavy,
    elements: [
      { id: "1", type: "scene_heading", content: "INT. RESTAURANT - NIGHT" },
      { id: "2", type: "action", content: "An intimate corner booth. Candlelight flickers." },
      { id: "3", type: "character", content: "CHARACTER A" },
      { id: "4", type: "dialogue", content: "I never thought I'd see you again." },
      { id: "5", type: "character", content: "CHARACTER B" },
      { id: "6", type: "parenthetical", content: "(avoiding eye contact)" },
      { id: "7", type: "dialogue", content: "Neither did I." },
      { id: "8", type: "action", content: "An awkward silence hangs between them." },
      { id: "9", type: "character", content: "CHARACTER A" },
      { id: "10", type: "dialogue", content: "So... what have you been up to?" },
    ],
  },
];

export function applyTemplate(templateId: string): ScreenplayElement[] {
  const template = SCREENPLAY_TEMPLATES.find(t => t.id === templateId);
  return template ? [...template.elements] : [];
}
