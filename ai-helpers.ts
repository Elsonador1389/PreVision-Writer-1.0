export async function generateScene(prompt: string): Promise<string> {
  if (!window.puter?.ai?.chat) {
    throw new Error('Puter AI not available. Please reload the page.');
  }

  const fullPrompt = `You are a professional screenwriter. Generate a screenplay scene based on this prompt: "${prompt}". 

Format your response as a proper screenplay scene with:
- Scene heading (INT/EXT. LOCATION - TIME)
- Action lines (what happens)
- Character names (ALL CAPS before dialogue)
- Dialogue
- Keep it concise (1-2 pages max)

Do NOT include explanations, only the formatted scene.`;

  return await window.puter.ai.chat(fullPrompt);
}

export async function generateDialogue(characterName: string, context: string, tone?: string): Promise<string> {
  if (!window.puter?.ai?.chat) {
    throw new Error('Puter AI not available. Please reload the page.');
  }

  const fullPrompt = `You are a professional screenwriter. Generate dialogue for the character "${characterName}".

Context: ${context}
${tone ? `Tone: ${tone}` : ''}

Generate 3-5 lines of dialogue that fit this character and context. Format it as:
${characterName.toUpperCase()}
(dialogue here)

Keep the voice consistent and natural. Do NOT include explanations.`;

  return await window.puter.ai.chat(fullPrompt);
}

export async function generateCharacter(characterName: string, archetypeOrDetails?: string): Promise<string> {
  if (!window.puter?.ai?.chat) {
    throw new Error('Puter AI not available. Please reload the page.');
  }

  const fullPrompt = `You are a professional screenwriter. Create a detailed character bio for "${characterName}".

${archetypeOrDetails ? `Character archetype/details: ${archetypeOrDetails}` : ''}

Include:
- Age, appearance, background
- Personality traits
- Motivations and goals
- Character arc potential
- Unique quirks or habits

Keep it concise but vivid (1 paragraph max). Do NOT use lists or bullet points.`;

  return await window.puter.ai.chat(fullPrompt);
}

export async function analyzeScript(scriptSummary: string): Promise<string> {
  if (!window.puter?.ai?.chat) {
    throw new Error('Puter AI not available. Please reload the page.');
  }

  const fullPrompt = `You are a professional script doctor. Analyze this screenplay and provide constructive feedback:

${scriptSummary}

Provide:
1. Strengths (2-3 points)
2. Areas for improvement (2-3 points)
3. Potential plot holes or inconsistencies
4. Suggestions for enhancing character development
5. Pacing and structure notes

Keep your analysis professional, constructive, and actionable.`;

  return await window.puter.ai.chat(fullPrompt);
}

export async function suggestImprovements(sceneText: string): Promise<string> {
  if (!window.puter?.ai?.chat) {
    throw new Error('Puter AI not available. Please reload the page.');
  }

  const fullPrompt = `You are a professional script doctor. Review this scene and suggest improvements:

${sceneText}

Provide specific suggestions for:
- Dialogue tightening
- Action line clarity
- Character voice consistency
- Pacing improvements

Keep suggestions brief and actionable (2-3 sentences max).`;

  return await window.puter.ai.chat(fullPrompt);
}
