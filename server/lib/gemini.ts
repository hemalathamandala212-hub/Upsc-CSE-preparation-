import { GoogleGenAI, Type } from '@google/genai';
import { hasGeminiConfig, serverConfig } from '../config.ts';

export interface MainsFeedbackResult {
  overallImpression: string;
  strengths: string[];
  gapsToAddress: string[];
  structureScoreOutOf10: number;
  contentScoreOutOf10: number;
  suggestions: string[];
  limitationsNote: string;
  modelUsed: string;
}

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!hasGeminiConfig()) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey: serverConfig.geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

export async function generateMainsAnswerFeedback(params: {
  paper: string;
  questionText: string;
  wordLimit: number;
  answerText: string;
  wordCount: number;
}): Promise<MainsFeedbackResult> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error('GEMINI_NOT_CONFIGURED');
  }

  const prompt = [
    `Evaluate this UPSC CSE Mains practice answer strictly as an academic mentor.`,
    `Paper: ${params.paper}`,
    `Word Limit: ${params.wordLimit} words (Student wrote ${params.wordCount} words)`,
    `Question: ${params.questionText}`,
    `Student Answer:\n${params.answerText}`,
    `Provide constructive, structured UPSC Mains feedback covering introduction, body relevance, constitutional/data examples, conclusion, and concrete next improvements.`,
  ].join('\n\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You are a strict, encouraging UPSC CSE Mains evaluator. Never fabricate official UPSC marks or claim official examiner authority. Return valid JSON matching the schema.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallImpression: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          gapsToAddress: { type: Type.ARRAY, items: { type: Type.STRING } },
          structureScoreOutOf10: { type: Type.NUMBER },
          contentScoreOutOf10: { type: Type.NUMBER },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'overallImpression',
          'strengths',
          'gapsToAddress',
          'structureScoreOutOf10',
          'contentScoreOutOf10',
          'suggestions',
        ],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Omit<
    MainsFeedbackResult,
    'limitationsNote' | 'modelUsed'
  >;

  return {
    overallImpression: parsed.overallImpression || 'Feedback generated.',
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    gapsToAddress: Array.isArray(parsed.gapsToAddress) ? parsed.gapsToAddress : [],
    structureScoreOutOf10: Math.min(10, Math.max(0, Number(parsed.structureScoreOutOf10 || 0))),
    contentScoreOutOf10: Math.min(10, Math.max(0, Number(parsed.contentScoreOutOf10 || 0))),
    suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
    limitationsNote:
      'Advisory AI-assisted rubric check only. It cannot verify factual citations or replace human UPSC mentor evaluation.',
    modelUsed: 'gemini-4-hydrogen',
  };
}
