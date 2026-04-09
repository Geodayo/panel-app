import Anthropic from '@anthropic-ai/sdk';
import { analysisResponseSchema, type AnalysisResponse } from './schemas';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function analyzeImages(images: File[]): Promise<AnalysisResponse> {
  if (images.length > 8) {
    throw new Error('Maximum 8 images allowed');
  }

  const base64Images = await Promise.all(
    images.map(async (image, index) => {
      const buffer = await image.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      return {
        type: 'image' as const,
        source: {
          type: 'base64' as const,
          media_type: image.type as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
          data: base64,
        },
      };
    })
  );

  const prompt = `You are a film director and video editor.

Analyze these uploaded images as sequential comic/manga panels (panel-1, panel-2, etc.).

Your job is NOT to describe the art. Your job is to DIRECT a cinematic video sequence using these panels.

Think like a director adapting still images into a dynamic video:
- Create a compelling narrative flow from the panels
- Emphasize important moments using camera movement
- Use zoom-ins to highlight emotion, action, or key details
- Use zoom-outs to establish context or reveal information
- Pan across panels to guide the viewer’s attention
- Add dramatic pacing (fast cuts for action, slow pushes for tension)

You will output a sequence of SHOTS (not panels). Multiple shots can reference the same panel.

Each shot must:
- Specify which panel it uses
- Define a start and end camera position (Ken Burns style)
- Include timing and easing for cinematic effect
- Include a short director-style rationale explaining the storytelling intent

Camera framing rules:
- x and y range from 0 to 1 (0 = left/top, 1 = right/bottom)
- scale = 1 means full panel, >1 means zoom in
- Use scale up to ~2.5 for dramatic close-ups
- Vary movement (push in, pull out, diagonal pan, static hold)

Pacing guidelines:
- Total video length: 8–20 seconds
- Shots: 3–8 total
- Vary shot durations (1–5 seconds)
- Revisit panels if it improves storytelling

Respond with valid JSON only. No markdown, no explanations.

Use this exact schema:

{
  "project": {
    "aspect_ratio": "9:16",
    "fps": 30,
    "total_duration_seconds": number
  },
  "shots": [
    {
      "panel_index": number,
      "duration_seconds": number,
      "start": { "x": number, "y": number, "scale": number },
      "end": { "x": number, "y": number, "scale": number },
      "easing": "ease_in" | "ease_out" | "ease_in_out" | "linear" | "punch",
      "ai_rationale": "short cinematic explanation of what this shot emphasizes"
    }
  ]
}

Important:
- Ensure total_duration_seconds equals the sum of all shot durations
- Ensure all values are valid JSON numbers (no strings for numbers)
- Do NOT include panel descriptions or analysis
- Focus entirely on cinematic storytelling through shots
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514', // Vision-capable model for image analysis
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          ...base64Images,
        ],
      },
    ],
  });

  const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

  // Clean the response
  let cleanResponse = responseText.trim();
  if (cleanResponse.startsWith('```json')) {
    cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleanResponse.startsWith('```')) {
    cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  try {
    const parsed = JSON.parse(cleanResponse);
    return analysisResponseSchema.parse(parsed);
  } catch (error) {
    throw new Error('Failed to parse Claude response as valid JSON');
  }
}