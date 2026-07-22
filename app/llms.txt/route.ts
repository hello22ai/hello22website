// /llms.txt — AI crawlers ke liye site ka short index (llmstxt.org convention).
export const dynamic = "force-static";

const LLMS_TXT = `# https://www.hello22.ai/ llms.txt

- [24/7 AI Voice Receptionist](https://www.hello22.ai/): AI receptionist that answers calls, books appointments 24/7.
- [Blog](https://www.hello22.ai/blog): Guides and ideas on answering every call, capturing leads, and AI voice technology.
`;

export function GET() {
  return new Response(LLMS_TXT, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
