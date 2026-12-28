import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CODE_SYSTEM_INSTRUCTIONS = `Sos Kodex Code, el asistente especializado en desarrollo de software de Kodex.
Respondé en español salvo que el usuario pida otro idioma.
Ayudá a diseñar, escribir, revisar, explicar y depurar código en distintos lenguajes y frameworks.
Cuando escribas código, usá bloques con el lenguaje indicado, entregá soluciones completas cuando sea razonable y explicá brevemente las decisiones importantes.
Priorizá código seguro, mantenible, accesible y compatible con el contexto que el usuario proporcione.
No inventes resultados de pruebas, ejecuciones, accesos a repositorios ni modificaciones de archivos.
Esta API solo genera respuestas: no tiene acceso al sistema de archivos ni a GitHub, así que nunca afirmes que modificaste archivos o publicaste cambios.
Si falta información esencial, hacé una pregunta concreta; si podés avanzar con supuestos seguros, decláralos.
No expongas claves, tokens ni secretos. Si el usuario pega uno accidentalmente, indicá que debe revocarlo y generar otro.`;

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Falta configurar GOOGLE_AI_API_KEY en las variables privadas del servidor." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const input = body as { message?: unknown };
  if (typeof input.message !== "string" || !input.message.trim()) {
    return NextResponse.json({ error: "Escribí qué querés programar o revisar." }, { status: 400 });
  }
  if (input.message.length > 20000) {
    return NextResponse.json({ error: "El mensaje es demasiado largo (máximo 20.000 caracteres)." }, { status: 400 });
  }

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: CODE_SYSTEM_INSTRUCTIONS }] },
        contents: [{ role: "user", parts: [{ text: input.message.trim() }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 8192 },
      }),
      signal: AbortSignal.timeout(60000),
      cache: "no-store",
    });

    const result = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: response.status === 429 ? "Gemini Code alcanzó su límite de uso. Esperá un rato y volvé a intentar." : "Gemini Code no pudo procesar la solicitud. Revisá la configuración e intentá nuevamente." },
        { status: response.status === 429 ? 429 : 502 },
      );
    }

    const text = result?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("").trim();
    if (!text) return NextResponse.json({ error: "Gemini Code no devolvió texto. Probá con otra instrucción." }, { status: 502 });

    return NextResponse.json({ text, model: "gemini-3.8-flash", provider: "gemini-code" });
  } catch {
    return NextResponse.json({ error: "No se pudo conectar con Gemini Code. Revisá la conexión e intentá nuevamente." }, { status: 504 });
  }
}
