import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export type ContentType =
  | "blog-post"
  | "email"
  | "social-media"
  | "product-description"
  | "ad-copy"
  | "landing-page";

export type Tone =
  | "professional"
  | "casual"
  | "persuasive"
  | "informative"
  | "humorous";

export interface GenerateRequest {
  prompt: string;
  contentType: ContentType;
  tone: Tone;
  wordCount?: number;
}

const CONTENT_TYPE_INSTRUCTIONS: Record<ContentType, string> = {
  "blog-post":
    "Write a blog post with a compelling headline, engaging introduction, well-structured body with subheadings, and a clear conclusion with a call-to-action.",
  email:
    "Write an email with a clear subject line suggestion, personalized greeting, concise body that delivers value, and a specific call-to-action. Format as: SUBJECT: [subject]\n\n[body]",
  "social-media":
    "Write engaging social media content. Include the main post, 3-5 relevant hashtags, and a suggested image description. Keep it punchy and platform-appropriate.",
  "product-description":
    "Write a product description with a compelling headline, key benefits (not just features), social proof language, and a clear call-to-action. Use bullet points for scanability.",
  "ad-copy":
    "Write ad copy with a powerful headline, benefit-focused body (2-3 sentences), and a strong call-to-action. Provide 3 variations for A/B testing.",
  "landing-page":
    "Write landing page copy including: hero headline + subheadline, value proposition, 3 key benefits with descriptions, social proof section placeholder, and CTA section.",
};

export function buildSystemPrompt(
  contentType: ContentType,
  tone: Tone,
  wordCount?: number
): string {
  const toneInstructions: Record<Tone, string> = {
    professional:
      "Use a professional, authoritative tone. Be formal but approachable.",
    casual: "Use a casual, conversational tone. Be friendly and relatable.",
    persuasive:
      "Use a persuasive tone. Focus on benefits, create urgency, overcome objections.",
    informative: "Use a clear, informative tone. Prioritize accuracy and clarity.",
    humorous: "Use a light, humorous tone. Be witty without being inappropriate.",
  };

  return `You are WriteAI, an expert copywriter and content strategist powered by Claude AI.
You specialize in creating high-converting, engaging content that drives real business results.

Content Type Instructions: ${CONTENT_TYPE_INSTRUCTIONS[contentType]}

Tone: ${toneInstructions[tone]}

${wordCount ? `Target Length: Aim for approximately ${wordCount} words.` : ""}

Important:
- Always deliver complete, ready-to-use content (not templates with placeholders)
- Lead with the most compelling element
- Use specific details and concrete language rather than vague generalities
- Every piece of content should have a clear purpose and call-to-action where appropriate
- Format the output clearly with proper headings and structure`;
}
