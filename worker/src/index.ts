/**
 * Servidor de IA de ApruebaYa (Cloudflare Worker).
 *
 * POST /quiz  { images: [{media_type, data(base64)}], text, n, level }
 *   -> { title, subject, questions: [{ q, options[4], answer, explain }] }
 *
 * La clave de Anthropic vive solo aquí (secreto ANTHROPIC_API_KEY), nunca en la web.
 * Solo acepta peticiones desde ALLOWED_ORIGIN y limita los juegos por persona.
 */
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

export interface Env {
  ANTHROPIC_API_KEY: string;
  /** Origen de la web, p. ej. https://victorvives35-tech.github.io (varios separados por comas). */
  ALLOWED_ORIGIN: string;
  /** Opcional: otro modelo. Por defecto claude-opus-5-5. */
  MODEL?: string;
  /** Opcional: juegos por persona y hora (por defecto 8). */
  MAX_PER_HOUR?: string;
}

const Body = z.object({
  images: z
    .array(z.object({
      media_type: z.enum(["image/jpeg", "image/png", "image/webp"]),
      data: z.string().min(100).max(5_000_000),
    }))
    .max(3)
    .default([]),
  text: z.string().max(14_000).default(""),
  n: z.union([z.literal(5), z.literal(10), z.literal(15)]).default(10),
  level: z.enum(["facil", "normal", "dificil"]).default("normal"),
});

const Quiz = z.object({
  title: z.string().min(1).max(120),
  subject: z.string().min(1).max(40),
  questions: z
    .array(z.object({
      q: z.string().min(3).max(400),
      options: z.array(z.string().min(1).max(200)).length(4),
      answer: z.number().int().min(0).max(3),
      explain: z.string().max(400),
    }))
    .min(1)
    .max(15),
});

/** Esquema JSON que el modelo debe cumplir (formato de salida garantizado). */
const QUIZ_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["readable", "title", "subject", "questions"],
  properties: {
    readable: { type: "boolean", description: "false si las fotos o el texto no contienen apuntes legibles" },
    title: { type: "string" },
    subject: { type: "string" },
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["q", "options", "answer", "explain"],
        properties: {
          q: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          answer: { type: "integer" },
          explain: { type: "string" },
        },
      },
    },
  },
} as const;

const LEVELS = {
  facil: "fácil: preguntas directas sobre las ideas más importantes",
  normal: "normal: mezcla de memoria y comprensión",
  dificil: "difícil: causas, relaciones y detalles, con distractores muy parecidos",
} as const;

function buildPrompt(b: z.infer<typeof Body>): string {
  return [
    "Eres el motor de ApruebaYa, una app española que convierte los apuntes de estudiantes de ESO y Bachillerato en un juego de preguntas tipo test.",
    b.images.length
      ? `Las ${b.images.length} imágenes adjuntas son fotos de los apuntes del estudiante (cuaderno, libro o pizarra).`
      : "",
    b.text ? `Apuntes del estudiante:\n"""\n${b.text}\n"""` : "",
    `Crea exactamente ${b.n} preguntas en español de dificultad ${LEVELS[b.level]}, basadas solo en el contenido de estos apuntes.`,
    "Cada pregunta tiene 4 opciones y una sola correcta; \"answer\" es el índice (0-3) de la correcta.",
    "Los distractores deben ser plausibles y del mismo tipo que la respuesta (fechas con fechas, personajes con personajes, cifras con cifras). Nada de \"todas las anteriores\", \"ninguna\" ni preguntas trampa.",
    "Varía el tipo de pregunta: conceptos, datos, causas y consecuencias, relaciones entre ideas. Preguntas cortas y claras para un adolescente.",
    "\"explain\" es una sola frase que explica por qué la respuesta es correcta y ayuda a recordarla.",
    "\"title\" es el tema en 2-6 palabras; \"subject\" es la asignatura en una palabra (Historia, Matemáticas, Biología, Lengua...).",
    "Si no hay apuntes legibles, pon readable a false, deja questions vacío y usa title para explicar al estudiante en una frase qué falla (por ejemplo, que la foto está borrosa).",
  ].filter(Boolean).join("\n\n");
}

/* Límite por persona: aproximado (memoria de cada instancia del Worker). Para un límite
   estricto, pon además un tope de gasto mensual en la consola de Anthropic. */
const hits = new Map<string, number[]>();
function allowed(ip: string, maxPerHour: number): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 3_600_000);
  if (recent.length >= maxPerHour) { hits.set(ip, recent); return false; }
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

function cors(origin: string | null, env: Env): Record<string, string> {
  const list = (env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
  const ok = origin && list.includes(origin) ? origin : list[0] ?? "";
  return {
    "Access-Control-Allow-Origin": ok,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
function json(data: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(data), { status, headers: { ...headers, "content-type": "application/json; charset=utf-8" } });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const origin = req.headers.get("Origin");
    const h = cors(origin, env);
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (url.pathname !== "/quiz" || req.method !== "POST") return json({ error: "No encontrado." }, 404, h);

    const origins = (env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim());
    if (!origin || !origins.includes(origin)) return json({ error: "Origen no permitido." }, 403, h);
    if (!env.ANTHROPIC_API_KEY) return json({ error: "El servidor de IA aún no está configurado." }, 503, h);

    const ip = req.headers.get("CF-Connecting-IP") ?? "anon";
    if (!allowed(ip, Number(env.MAX_PER_HOUR) || 8)) {
      return json({ error: "Has creado muchos juegos seguidos. Espera un rato y vuelve a probar." }, 429, h);
    }

    let body: z.infer<typeof Body>;
    try {
      body = Body.parse(await req.json());
    } catch {
      return json({ error: "Petición no válida." }, 400, h);
    }
    if (!body.images.length && body.text.trim().length < 80) {
      return json({ error: "Manda al menos una foto o pega un poco más de texto." }, 400, h);
    }

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const content: Anthropic.Beta.BetaContentBlockParam[] = [
      ...body.images.map(img => ({
        type: "image" as const,
        source: { type: "base64" as const, media_type: img.media_type, data: img.data },
      })),
      { type: "text", text: buildPrompt(body) },
    ];

    try {
      const response = await client.beta.messages.create({
        model: env.MODEL || "claude-opus-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "medium", format: { type: "json_schema", schema: QUIZ_SCHEMA } },
        messages: [{ role: "user", content }],
      });

      if (response.stop_reason === "refusal") {
        return json({ error: "No he podido crear preguntas con ese contenido. Prueba con otros apuntes." }, 422, h);
      }
      if (response.stop_reason === "max_tokens") {
        return json({ error: "Demasiado contenido de una vez. Prueba con menos preguntas o menos fotos." }, 422, h);
      }
      const text = response.content
        .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
        .map(b => b.text)
        .join("");
      const raw = JSON.parse(text) as { readable?: boolean; title?: string };
      if (raw.readable === false) {
        return json({ error: raw.title || "No se leen bien los apuntes. Prueba con una foto más nítida." }, 422, h);
      }
      const quiz = Quiz.safeParse(raw);
      if (!quiz.success) return json({ error: "La IA respondió algo raro. Dale otra vez." }, 502, h);
      return json(quiz.data, 200, h);
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) {
        return json({ error: "Hay mucha gente creando juegos ahora mismo. Prueba en un minuto." }, 429, h);
      }
      if (err instanceof Anthropic.BadRequestError) {
        return json({ error: "No he podido leer esas fotos. Prueba con otras en JPG." }, 400, h);
      }
      if (err instanceof Anthropic.AuthenticationError) {
        return json({ error: "El servidor de IA no está bien configurado." }, 503, h);
      }
      if (err instanceof Anthropic.APIError) {
        return json({ error: "La IA no está disponible ahora mismo. Prueba en un rato." }, 502, h);
      }
      if (err instanceof SyntaxError) {
        return json({ error: "La IA respondió algo raro. Dale otra vez." }, 502, h);
      }
      return json({ error: "Algo ha fallado. Prueba otra vez." }, 500, h);
    }
  },
};
