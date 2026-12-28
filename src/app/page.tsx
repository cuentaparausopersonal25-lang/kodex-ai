"use client";

import { useState } from "react";
import {
  Activity, ArrowUp, Bell, Bot, Code2, Command, Gauge, Github,
  Menu, MessageSquare, Plus, Settings2, Sparkles, X, Zap,
} from "lucide-react";

type Mode = "chat" | "code";

export default function Home() {
  const [mode, setMode] = useState<Mode>("chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: "¡Buenas! Soy Kodex. Ya puedo responder usando Gemini desde el servidor. ¿Qué querés hacer hoy?" },
  ]);
  const [active, setActive] = useState("Chat");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice] = useState("Gemini conectado desde el servidor · tu clave permanece privada.");
  const [isSending, setIsSending] = useState(false);

  async function sendMessage() {
    const clean = message.trim();
    if (!clean || isSending) return;

    setMessages((current) => [...current, { role: "user", text: clean }]);
    setMessage("");
    setIsSending(true);

    try {
      const response = await fetch(mode === "code" ? "/api/code" : "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, mode }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "No se pudo obtener una respuesta.");
      }
      setMessages((current) => [...current, { role: "assistant", text: data.text }]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Ocurrió un error inesperado.";
      setMessages((current) => [...current, { role: "assistant", text: `No pude responder: ${errorMessage}` }]);
    } finally {
      setIsSending(false);
    }
  }

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30"><Command size={22} /></div>
        <div><div className="text-lg font-bold tracking-wide">KODEX<span className="text-blue-400">.</span></div><div className="text-[10px] uppercase tracking-[.25em] text-slate-500">Intelligence OS</div></div>
        <button className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Cerrar menú"><X size={18} /></button>
      </div>
      <div className="px-3">
        <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.2em] text-slate-600">Workspace</div>
        {[
          { name: "Chat", icon: MessageSquare },
          { name: "Chat Code", icon: Code2 },
          { name: "Actividad", icon: Activity },
        ].map(({ name, icon: Icon }) => (
          <button key={name} onClick={() => { setActive(name); if (name === "Chat Code") setMode("code"); if (name === "Chat") setMode("chat"); setSidebarOpen(false); }} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active === name ? "bg-blue-500/15 text-blue-200 ring-1 ring-blue-400/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
            <Icon size={17} /><span>{name}</span>
          </button>
        ))}
      </div>
      <div className="mt-8 px-3">
        <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.2em] text-slate-600">Sistema</div>
        <button onClick={() => { setActive("Integraciones"); setSidebarOpen(false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/5"><Github size={17} />Integraciones</button>
        <button onClick={() => { setActive("Configuración"); setSidebarOpen(false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/5"><Settings2 size={17} />Configuración</button>
      </div>
      <div className="mt-auto p-4">
        <div className="rounded-2xl border border-blue-400/15 bg-blue-500/[.07] p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-200"><Sparkles size={15} /> Kodex en desarrollo</div>
          <p className="text-[11px] leading-5 text-slate-400">Las funciones externas se conectarán de forma gradual y segura.</p>
        </div>
      </div>
    </div>
  );

  return (
    <main className={`min-h-screen lg:flex ${mode === "code" ? "code-mode" : ""}`}>
      <aside className="glass fixed inset-y-0 left-0 z-40 hidden w-[252px] border-y-0 border-l-0 lg:block">{nav}</aside>
      {sidebarOpen && <div className="fixed inset-0 z-50 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)}><aside className="glass h-full w-[280px]" onClick={(event) => event.stopPropagation()}>{nav}</aside></div>}
      <section className="min-w-0 flex-1 lg:ml-[252px]">
        <header className="glass sticky top-0 z-30 flex h-[72px] items-center justify-between border-x-0 border-t-0 px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Abrir menú"><Menu size={20} /></button>
            <div><div className="text-sm font-semibold">{active === "Chat Code" ? "Chat Code" : active}</div><div className="text-[10px] text-slate-500">Tu espacio de trabajo inteligente</div></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/[.07] px-3 py-1.5 text-[10px] text-amber-200 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-amber-300" /> GEMINI</div>
            <button className="relative rounded-xl p-2 text-slate-400 hover:bg-white/5" aria-label="Notificaciones"><Bell size={18} /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-400" /></button>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-xs font-bold text-white">K</div>
          </div>
        </header>

        <div className="mx-auto max-w-[1440px] p-4 sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div><div className="mb-1 flex items-center gap-2 text-xs text-blue-300"><Sparkles size={14} /> KODEX AI PLATFORM</div><h1 className="text-2xl font-bold sm:text-3xl">Pensá. Creá. <span className="gradient-text">Evolucioná.</span></h1><p className="mt-2 text-sm text-slate-400">Una plataforma multipropósito para tus ideas y proyectos.</p></div>
            <button onClick={() => { setMessages([{ role: "assistant", text: "Nueva conversación iniciada. ¿En qué te ayudo?" }]); setActive("Chat"); setMode("chat"); }} className="flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-400"><Plus size={15} /> Nueva conversación</button>
          </div>
          <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[.06] px-4 py-3 text-xs text-amber-100"><Zap size={15} className="shrink-0 text-amber-300" /><span>{notice}</span></div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,.85fr)]">
            <div className="panel flex min-h-[620px] flex-col overflow-hidden rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] px-5 py-4">
                <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300"><Bot size={19} /></div><div><div className="text-sm font-semibold">Asistente Kodex</div><div className="flex items-center gap-1.5 text-[10px] text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Interfaz disponible · Gemini en servidor</div></div></div>
                <div className="flex rounded-xl border border-white/[.08] bg-black/20 p-1">
                  <button onClick={() => { setMode("chat"); setActive("Chat"); }} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${mode === "chat" ? "bg-blue-500/20 text-blue-200" : "text-slate-500"}`}><MessageSquare size={14} /> Chat normal</button>
                  <button onClick={() => { setMode("code"); setActive("Chat Code"); }} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${mode === "code" ? "bg-blue-500/20 text-blue-200" : "text-slate-500"}`}><Code2 size={14} /> Chat Code</button>
                </div>
              </div>
              <div className="flex-1 space-y-5 overflow-y-auto p-5">
                <div className="mx-auto max-w-md py-3 text-center"><div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-400/10 text-blue-200 ring-1 ring-blue-300/20"><Sparkles size={25} /></div><h2 className="text-lg font-semibold">¿Qué vamos a crear hoy?</h2><p className="mt-1 text-xs text-slate-500">Preguntá, explorá ideas o trabajá con código.</p></div>
                {messages.map((item, index) => <div key={index} className={`flex gap-3 ${item.role === "user" ? "justify-end" : ""}`}>{item.role === "assistant" && <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300"><Bot size={16} /></div>}<div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${item.role === "user" ? "bg-blue-600/80 text-white" : "border border-white/[.07] bg-white/[.035] text-slate-300"}`}>{item.text}</div>{item.role === "user" && <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-xs">Tú</div>}</div>)}
              </div>
              <div className="border-t border-white/[.07] p-4"><div className="rounded-2xl border border-white/10 bg-black/20 p-2 focus-within:border-blue-400/40"><textarea value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder={mode === "code" ? "Describí qué querés programar o analizar..." : "Escribile a Kodex..."} rows={2} className="w-full resize-none bg-transparent px-3 py-2 text-sm text-slate-200 outline-none placeholder:text-slate-600" /><div className="flex items-center justify-between px-2 pb-1"><span className="text-[10px] text-slate-600">{isSending ? "Kodex está pensando..." : "Enter para enviar · Shift + Enter para nueva línea"}</span><button onClick={sendMessage} disabled={!message.trim() || isSending} className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500 text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-30" aria-label="Enviar mensaje"><ArrowUp size={18} /></button></div></div><p className="mt-2 text-center text-[10px] text-slate-600">Kodex puede equivocarse. Revisá las respuestas y los cambios sugeridos.</p></div>
            </div>

            <div className="space-y-5">
              <div className="panel rounded-2xl p-5"><div className="mb-4 flex items-center gap-2 text-sm font-semibold"><Gauge size={17} className="text-blue-300" /> Estado del sistema</div><div className="space-y-3">{[{ name: "Interfaz web", status: "Disponible", ok: true }, { name: "Base de datos", status: "Sin conectar", ok: false }, { name: "Proveedores de IA", status: "Sin conectar", ok: false }, { name: "GitHub Actions", status: "Pendiente", ok: false }, { name: "Notificaciones push", status: "Pendiente", ok: false }].map((item) => <div key={item.name} className="flex items-center justify-between text-xs"><span className="text-slate-400">{item.name}</span><span className={item.ok ? "text-emerald-300" : "text-amber-300"}>{item.status}</span></div>)}</div></div>
              <div className="panel rounded-2xl p-5"><div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Activity size={17} className="text-cyan-300" /> Próximos pasos</div><p className="text-xs leading-5 text-slate-400">La conexión con Gemini está preparada. Después podemos sumar memoria, análisis de imágenes e integraciones con permisos controlados.</p></div>
            </div>
          </div>
          <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/[.06] py-5 text-[10px] text-slate-600"><span>© 2026 Kodex AI · Proyecto en desarrollo</span><span>Seguridad primero · Control humano</span></footer>
        </div>
      </section>
    </main>
  );
}
