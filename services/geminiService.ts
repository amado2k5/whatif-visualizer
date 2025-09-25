import { GoogleGenAI, Type } from "@google/genai";
import { WhiteboardStep } from '../types';

// Fix: Aligned with @google/genai guidelines to use process.env.API_KEY directly,
// assuming it's available in the execution environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const responseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.STRING, description: "A unique identifier for any created element ('draw' or 'write') so it can be targeted later by 'color' or 'erase'." },
            type: { type: Type.STRING, description: "Action type: 'draw', 'write', 'pan', 'zoom', 'color', or 'erase'." },
            description: { type: Type.STRING, description: "A brief narration of this animation step for the user to read." },
            svgPath: { type: Type.STRING, description: "For 'draw' type. The 'd' attribute for an SVG <path> element. Should be simple, recognizable shapes." },
            text: { type: Type.STRING, description: "For 'write' type. The text to display." },
            position: {
                type: Type.OBJECT,
                properties: {
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER }
                },
                description: "Coordinates for 'draw' start or 'write' position on a 1000x1000 canvas."
            },
            fontSize: { type: Type.NUMBER, description: "For 'write' type. e.g., 20" },
            targetPosition: {
                type: Type.OBJECT,
                properties: {
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER }
                },
                description: "For 'pan' type. The center point to pan to."
            },
            zoomLevel: { type: Type.NUMBER, description: "For 'zoom' type. 1 is default, >1 is zoom in, <1 is zoom out. The final step must be a zoom out (e.g. 0.8) to show the full picture." },
            targetId: { type: Type.STRING, description: "For 'color' or 'erase' type. The ID of the element to modify." },
            color: { type: Type.STRING, description: "For 'color' type. A valid hex color string (e.g., '#ff0000')." },
            duration: { type: Type.NUMBER, description: "Estimated duration for this step's animation in milliseconds." },
        },
        required: ["type", "description"]
    }
};


export async function generateAnimationSteps(prompt: string): Promise<WhiteboardStep[]> {
    const fullPrompt = `
        Based on the user's "what if" scenario, create a step-by-step plan for a compelling whiteboard animation that visually explains the consequences. 
        The plan must be a JSON array of objects, strictly adhering to the provided JSON schema.
        The animation should tell a logical and creative story, starting from the initial scenario and exploring its effects. 
        The coordinate system is a 1000x1000 canvas, with (0,0) at the top-left.
        Keep drawings simple and iconic. 
        Make the narrative flow. Start by drawing the core concept, then add consequences, connections, and text to explain.
        IMPORTANT: The very last step MUST be a 'zoom' type with a zoomLevel less than 1 (e.g., 0.8) to show the entire board.

        User's scenario: "${prompt}"
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: fullPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const jsonText = response.text.trim();
        const steps: WhiteboardStep[] = JSON.parse(jsonText);

        if (!Array.isArray(steps) || steps.length === 0) {
            throw new Error("API returned an invalid or empty array of steps.");
        }
        
        return steps;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to parse or retrieve animation steps from the API.");
    }
}