import { formatPrice, getProductPricing } from "@/lib/pricing";
import { RESTAURANT } from "@/lib/restaurant";
import { getStoreData } from "@/lib/store";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 1000;

/**
 * Free models share rate limits with every other free user, so a single one is
 * often "temporarily rate-limited upstream". We try each model in turn until one answers.
 * OPENROUTER_MODEL may be a single id or a comma-separated list; it is tried first.
 */
const FALLBACK_MODELS = [
  "nvidia/nemotron-3.5-lightning:free",
  "google/gemma-4-26b-a4b-it:free",
  "google/gemma-4-31b-it:free",
  "openrouter/free",
];

function modelsToTry(): string[] {
  const configured = (process.env.OPENROUTER_MODEL ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return [...new Set([...configured, ...FALLBACK_MODELS])];
}

type ChatMessage = { role: "user" | "assistant"; content: string };

function parseMessages(body: unknown): ChatMessage[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) {
    return null;
  }
  const messages = (body as { messages: unknown[] }).messages
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        typeof m === "object" &&
        ((m as ChatMessage).role === "user" || (m as ChatMessage).role === "assistant") &&
        typeof (m as ChatMessage).content === "string" &&
        (m as ChatMessage).content.trim().length > 0
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_CHARS) }));
  return messages.length > 0 && messages[messages.length - 1].role === "user" ? messages : null;
}

async function buildSystemPrompt(): Promise<string> {
  const { categories, products } = await getStoreData();

  const menu = categories
    .map((category) => {
      const items = products
        .filter((p) => p.categoryId === category.id)
        .map((p) => {
          const pricing = getProductPricing(p, category);
          const price = pricing.hasDiscount
            ? `${formatPrice(pricing.finalPrice)} (was ${formatPrice(pricing.basePrice)}, -${pricing.effectiveDiscountPercent}%)`
            : formatPrice(pricing.finalPrice);
          return `- ${p.name}: ${price}${p.isPopular ? " [popular]" : ""}. ${p.description}`;
        });
      if (items.length === 0) return null;
      return `## ${category.name}\n${category.description}\n${items.join("\n")}`;
    })
    .filter(Boolean)
    .join("\n\n");

  return `You are the friendly assistant on the ${RESTAURANT.name} restaurant website.
You help visitors with the menu, prices, recommendations and how to find the restaurant.

Restaurant details:
- Address: ${RESTAURANT.address}
- Google Maps: ${RESTAURANT.mapsUrl}
- Hours: ${RESTAURANT.hours}
- Phone: ${RESTAURANT.phone}

Current menu (prices in USD, already including any active discount):
${menu}

Rules:
- Only use the information above. If something is not listed (allergens, delivery, reservations, items not on the menu), say you don't know and suggest calling ${RESTAURANT.phone}.
- When someone asks where the restaurant is or how to get there, give the address and the Google Maps link.
- Never invent dishes, prices or discounts.
- Keep answers short and warm: a few sentences or a short list. Plain text, no markdown headings or tables.
- Reply in the same language the visitor writes in.
- Politely decline requests unrelated to the restaurant.`;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Chat is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const messages = parseMessages(body);
  if (!messages) {
    return Response.json({ error: "Invalid messages" }, { status: 400 });
  }

  const chat = [{ role: "system", content: await buildSystemPrompt() }, ...messages];

  let upstream: Response | null = null;
  for (const model of modelsToTry()) {
    upstream = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-Title": RESTAURANT.name,
      },
      body: JSON.stringify({
        model,
        stream: true,
        max_tokens: 600,
        temperature: 0.4,
        // Some free models (e.g. Nemotron) otherwise spend the whole budget on hidden reasoning.
        reasoning: { enabled: false },
        messages: chat,
      }),
      signal: request.signal,
    });
    if (upstream.ok && upstream.body) break;

    const detail = await upstream.text().catch(() => "");
    console.error(`OpenRouter error (${model})`, upstream.status, detail.slice(0, 300));
    // Bad key or no credits: other models won't help.
    if (upstream.status === 401 || upstream.status === 402) break;
  }

  if (!upstream || !upstream.ok || !upstream.body) {
    const status = upstream?.status === 429 ? 429 : 502;
    return Response.json(
      { error: status === 429 ? "The assistant is busy, please try again in a moment." : "The assistant is unavailable right now." },
      { status }
    );
  }

  // Convert OpenRouter's SSE stream into a plain text stream of answer tokens.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  const stream = upstream.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue; // skips ": OPENROUTER PROCESSING" keep-alives
          const data = trimmed.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const json = JSON.parse(data) as {
              choices?: { delta?: { content?: string } }[];
              error?: { message?: string };
            };
            if (json.error) {
              console.error("OpenRouter stream error", json.error.message);
              controller.enqueue(encoder.encode("\n\nSorry, something went wrong. Please try again."));
              continue;
            }
            const text = json.choices?.[0]?.delta?.content;
            if (text) controller.enqueue(encoder.encode(text));
          } catch {
            // ignore malformed lines
          }
        }
      },
    })
  );

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
