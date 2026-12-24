import { createTextStreamResponse, streamText } from "ai";
import { instructions } from "@/lib/agent";
import { MAX_HISTORY, MAX_QUESTION, MAX_REPLY, type ChatMessage } from "@/lib/chat";
import { allowQuestion } from "@/lib/rate-limit";

export const maxDuration = 30;

const MODEL = process.env.CHAT_MODEL ?? "anthropic/claude-opus-5.6";
const MAX_BODY = 40_000;

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Only plain user and assistant text gets through, ending with a question. */
function readMessages(raw: string): ChatMessage[] | null {
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list) || list.length === 0 || list.length > MAX_HISTORY) return null;

  const messages: ChatMessage[] = [];
  for (const m of list as { role?: unknown; text?: unknown }[]) {
    if ((m?.role !== "user" && m?.role !== "assistant") || typeof m.text !== "string") return null;
    const text = m.text.trim();
    if (!text || text.length > (m.role === "user" ? MAX_QUESTION : MAX_REPLY)) return null;
    messages.push({ role: m.role, text });
  }
  return messages.at(-1)!.role === "user" ? messages : null;
}

export async function POST(request: Request) {
  // Browsers say where a request comes from; this turns away other sites.
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return fail(403, "Not allowed");

  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, "Too long");
  const messages = readMessages(raw);
  if (!messages) return fail(400, "Bad request");

  const visitor = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!allowQuestion(visitor)) return fail(429, "Too many questions");

  const result = streamText({
    model: MODEL,
    instructions,
    messages: messages.map((m) => ({ role: m.role, content: m.text })),
    // Thinking counts towards this too, so it is roomier than the answers need.
    maxOutputTokens: 1500,
    maxRetries: 1,
    timeout: { totalMs: 25_000 },
    abortSignal: request.signal,
    providerOptions: { anthropic: { effort: "low" } },
    onError: ({ error }) => console.error("[chat]", error instanceof Error ? `${error.name}: ${error.message}` : error),
  });

  // Hold the response until the first words arrive, so a failure (no credit,
  // no credentials, provider down) is a real error status and not an empty 200.
  const parts = result.stream.getReader();
  const nextText = async () => {
    for (;;) {
      const { done, value } = await parts.read();
      if (done) return null;
      if (value.type === "text-delta" && value.text) return value.text;
      if (value.type === "error" || value.type === "abort") throw new Error("The model stopped early");
    }
  };

  let first: string | null;
  try {
    first = await nextText();
  } catch {
    first = null;
  }
  if (first === null) return fail(503, "Unavailable");

  const opening = first;
  return createTextStreamResponse({
    headers: { "Cache-Control": "no-store" },
    stream: new ReadableStream<string>({
      start(controller) {
        controller.enqueue(opening);
      },
      async pull(controller) {
        try {
          const text = await nextText();
          if (text === null) controller.close();
          else controller.enqueue(text);
        } catch (error) {
          controller.error(error);
        }
      },
      cancel: (reason) => parts.cancel(reason),
    }),
  });
}
