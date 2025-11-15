// Puter.js AI service - completely free, no API key needed!
declare global {
  interface Window {
    puter: {
      ai: {
        chat: (prompt: string, options?: {
          stream?: boolean;
          model?: string;
        }) => Promise<any>;
      };
    };
  }
}

export type AIGenerationType = 
  | 'suggestion'
  | 'scene'
  | 'dialogue'
  | 'character'
  | 'full_script'
  | 'action'
  | 'continuity';

interface GenerateOptions {
  type: AIGenerationType;
  context?: string;
  prompt?: string;
  characterName?: string;
  sceneDescription?: string;
}

export class AIService {
  private static instance: AIService;

  private constructor() {}

  static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  async generate(options: GenerateOptions): Promise<string> {
    if (typeof window === 'undefined' || !window.puter) {
      throw new Error('Puter.js is not loaded. Please reload the page.');
    }

    const prompt = this.buildPrompt(options);
    
    try {
      const response = await window.puter.ai.chat(prompt, {
        model: 'gpt-4o-mini'
      });
      
      // Puter.js can return object or string
      if (typeof response === 'string') {
        return response;
      } else if (response && typeof response === 'object') {
        // Could be { message: string } or { text: string } etc
        return response.message || response.text || response.content || String(response);
      }
      
      return '';
    } catch (error) {
      console.error('AI generation error:', error);
      throw new Error('Error generating AI content. Please try again.');
    }
  }

  async generateStream(
    options: GenerateOptions,
    onChunk: (text: string) => void
  ): Promise<void> {
    if (typeof window === 'undefined' || !window.puter) {
      throw new Error('Puter.js is not loaded.');
    }

    const prompt = this.buildPrompt(options);
    
    try {
      const response = await window.puter.ai.chat(prompt, {
        stream: true,
        model: 'gpt-4o-mini'
      });

      // Check if response is iterable (for streaming)
      if (response && typeof response[Symbol.asyncIterator] === 'function') {
        for await (const part of response) {
          // Puter.js can return different formats
          const text = part?.text || part?.message || part?.content || (typeof part === 'string' ? part : '');
          if (text) {
            onChunk(text);
          }
        }
      } else {
        // Fallback: if stream doesn't work, return full response
        const text = typeof response === 'string' 
          ? response 
          : response?.message || response?.text || response?.content || '';
        if (text) {
          onChunk(text);
        }
      }
    } catch (error) {
      console.error('AI stream error:', error);
      throw new Error('Error generating AI content.');
    }
  }

  private buildPrompt(options: GenerateOptions): string {
    const { type, context, prompt, characterName, sceneDescription } = options;

    switch (type) {
      case 'suggestion':
        return `As a professional screenwriter, analyze the following context and provide a brief, specific recommendation for improvement:

Context: ${context || prompt}

Respond ONLY with the recommendation, without additional explanations.`;

      case 'scene':
        return `Write a professional scene for a screenplay in industry-standard format. 

${sceneDescription ? `Scene description: ${sceneDescription}` : ''}
${context ? `Additional context: ${context}` : ''}
${prompt || ''}

Use the format:
INT./EXT. LOCATION - TIME

Then action and dialogue. Be concise and professional. Write in screenplay format.`;

      case 'dialogue':
        return `Write natural, professional dialogue for ${characterName || 'the main character'}.

Context: ${context || prompt}

First write CHARACTER NAME (in caps), then the dialogue. Respond in screenplay format.`;

      case 'character':
        return `Create a detailed character for a screenplay.

${prompt ? `Description: ${prompt}` : ''}
${context ? `Context: ${context}` : ''}

Include: name, physical description, traits, motivation, and arc.`;

      case 'full_script':
        return `Write a complete screenplay in professional industry-standard format.

Theme/Story: ${prompt || context}

Use standard screenplay format:
- INT./EXT. LOCATION - TIME for scene headings
- Action described visually
- CHARACTER NAME (caps) above dialogue
- Dialogue natural and concise

Write 3-5 scenes that form a complete story with beginning, middle, and end.`;

      case 'action':
        return `Write action/description for a scene in screenplay format.

${context || prompt}

Be visual, concise, in present tense. Action only, no dialogue.`;

      case 'continuity':
        return `As a script supervisor, check continuity and provide recommendations:

${context || prompt}

Point out potential continuity errors or inconsistencies.`;

      default:
        return prompt || context || '';
    }
  }
}

export const aiService = AIService.getInstance();
