export default async (req) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  try {
    const { question } = await req.json();
    if (!question || typeof question !== "string") {
      return new Response(JSON.stringify({ error: "Escribe una pregunta." }), { status: 400, headers: { "Content-Type": "application/json" } });
    }
    const key = Netlify.env.get("GEMINI_API_KEY");
    if (!key) return new Response(JSON.stringify({ error: "Falta configurar GEMINI_API_KEY en Netlify." }), { status: 500, headers: { "Content-Type": "application/json" } });
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + key, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ system_instruction: { parts: [{ text: "Eres un tutor amable para estudiantes de 1º de ESO. Explica en español sencillo, paso a paso, con ejemplos. No des por hecho que el estudiante entiende términos difíciles." }] }, contents: [{ role: "user", parts: [{ text: question }] }] })
    });
    const data = await response.json();
    if (!response.ok) return new Response(JSON.stringify({ error: data.error?.message || "Error de Gemini." }), { status: 502, headers: { "Content-Type": "application/json" } });
    const answer = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "No he podido generar una respuesta.";
    return new Response(JSON.stringify({ answer }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Error interno del tutor." }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
};