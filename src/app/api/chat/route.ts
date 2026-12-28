import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMode = "chat" | "code";

const SYSTEM_INSTRUCTIONS: Record<ChatMode, string> = {
  chat: "Sos Kodex, un asistente de IA multipropósito. Respondé en español claro y natural, adaptándote al idioma del usuario. Sé útil, preciso y transparente cuando no sepas algo. No afirmes que ejecutaste acciones que no realizaste.",
  code: "Sos Kodex Code, un asistente especializado en programación. Explicá soluciones paso a paso, escribí código seguro y mantenible, señalá supuestos y posibles errores. No afirmes haber ejecutado, probado o modificado archivos si no lo hiciste. Respondé en español salvo que el usuario pida otro idioma.",
};

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Falta configurar GOOGLE_AI_API_KEY en las variables privadas del servidor." },
      { status: 503 },
    );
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

  const input = body as { message?: unknown; mode?: unknown };
  if (typeof input.message !== "string" || !input.message.trim()) {
    return NextResponse.json({ error: "Escribí un mensaje para Kodex." }, { status: 400 });
  }
  if (input.message.length > 12000) {
    return NextResponse.json({ error: "El mensaje es demasiado largo (máximo 12.000 caracteres)." }, { status: 400 });
  }

  const mode: ChatMode = input.mode === "code" ? "code" : "chat";

  try {
    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTIONS[mode] }] },
          contents: [{ role: "user", parts: [{ text: input.message.trim() }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
        }),
        signal: AbortSignal.timeout(45000),
        cache: "no-store",
      },
    );

    const result = await geminiResponse.json();
    if (!geminiResponse.ok) {
      const status = geminiResponse.status === 429 ? 429 : 502;
      return NextResponse.json(
        { error: geminiResponse.status === 429
          ? "Gemini alcanzó su límite de uso. Esperá un rato y volvé a intentar."
          : "El proveedor de IA no pudo procesar el mensaje. Revisá la configuración y volvé a intentar." },
        { status },
      );
    }

    const text = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("")
      .trim();

    if (!text) {
      return NextResponse.json({ error: "Gemini no devolvió texto. Probá con otro mensaje." }, { status: 502 });
    }

    return NextResponse.json({ text, model: "gemini-3.8-flash" });
  } catch {
    return NextResponse.json(
      { error: "No se pudo conectar con Gemini. Revisá la conexión e intentá nuevamente." },
      { status: 504 },
    );
  }
}
