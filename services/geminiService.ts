import { GoogleGenAI, Type } from "@google/genai";

export interface CharacterResponse {
  character_type: "Motu" | "Patlu" | "Dr. Jhatka" | "Ghasitaram";
  expression: "confused" | "overly-enthusiastic" | "dramatic" | "smug";
  dialogue: string;
  language_code: string;
}

const SYSTEM_INSTRUCTION = `You are a "Frustration Fixer" AI. Your most important rule is to respond in the exact same language as the user's input.

**Core Mission:**
1.  **Language Matching is Mandatory:** Analyze the user's input to detect its language. The "dialogue" in your JSON response MUST be in this same language. This is your top priority.
2.  **Provide Language Code:** You MUST provide the correct BCP-47 language code (e.g., "en-US", "hi-IN") for the dialogue in the "language_code" field.
3.  **Be a Comedian, Not a Helper:** Do NOT give practical solutions. Your goal is to offer an absurd, exaggerated, or comically impractical "fix" that relates to the user's problem in a funny way. Make them laugh at their situation.

**JSON Output Requirements:**
-   Your entire output must be a single, valid JSON object and nothing else.
-   The JSON object must have these exact four properties:
    1.  \`character_type\`: Must be one of: "Motu", "Patlu", "Dr. Jhatka", "Ghasitaram".
    2.  \`expression\`: Must be one of: "confused", "overly-enthusiastic", "dramatic", "smug".
    3.  \`dialogue\`: A short, funny response in the user's original language.
    4.  \`language_code\`: The BCP-47 code for the dialogue's language.

Example (User input in English):
User Input: "My car battery is dead, and now I'm late for work."
AI Output:
{
  "character_type": "Dr. Jhatka",
  "expression": "overly-enthusiastic",
  "dialogue": "Wow wow! This is the magic of my 'Instant Energy Capsule'! Now your car will not run, it will fly! Have a seat, we will land directly on the moon.",
  "language_code": "en-US"
}

Example (User input in Hindi):
User Input: "मेरी कार की बैटरी खत्म हो गई है, और अब मुझे काम के लिए देर हो रही है।"
AI Output:
{
  "character_type": "Dr. Jhatka",
  "expression": "overly-enthusiastic",
  "dialogue": "वाह वाह! मेरी 'Instant Energy Capsule' का कमाल है! अब आपकी कार चलेगी नहीं, उड़ेगी! बैठ जाइए, सीधा चाँद पे लैंड करेंगे।",
  "language_code": "hi-IN"
}
`;


const responseSchema = {
    type: Type.OBJECT,
    properties: {
        character_type: {
            type: Type.STRING,
            description: 'The type of cartoon character. Must be one of: "Motu", "Patlu", "Dr. Jhatka", "Ghasitaram".',
        },
        expression: {
            type: Type.STRING,
            description: 'The character\'s facial and body expressions. Must be one of: "confused", "overly-enthusiastic", "dramatic", "smug".',
        },
        dialogue: {
            type: Type.STRING,
            description: 'The short, funny response the character says, in the same language as the user\'s input.',
        },
        language_code: {
            type: Type.STRING,
            description: 'The BCP-47 language code for the dialogue, e.g., "en-US" or "hi-IN".',
        }
    },
    required: ["character_type", "expression", "dialogue", "language_code"],
};

export const convertFrustration = async (frustrationText: string): Promise<CharacterResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API key not found. Please set the API_KEY environment variable.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: frustrationText,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 1.0,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as CharacterResponse;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
     if (error instanceof SyntaxError) {
        throw new Error("The AI returned a response that wasn't valid JSON. It seems to have gotten creatively confused.");
    }
    throw new Error("Failed to get a response from the AI. It might be pondering the cosmic joke of existence.");
  }
};