import { supabase } from "./supabase";

const demoReply = (message) => {
  const text = message.toLowerCase();
  if (text.includes("hello") || text.includes("hi")) return "Great greeting! You can say: “Hello! How are you?” Now try asking me a question in English.";
  if (text.includes("name")) return "Good question. Say: “My name is …” or ask: “What is your name?”";
  if (text.includes("mongol") || text.includes("монгол")) return "Би англи хэлээр ярилцаж, алдааг чинь энгийн монгол тайлбартай засаж өгнө. Англи өгүүлбэр бичээд үзээрэй.";
  if (text.includes(" i ")) return "Remember: “I am …” for a feeling or description, and “I have …” for something you own. Try one sentence.";
  return "Nice try! Please write one short English sentence. I will correct it, explain the important mistake in Mongolian, and ask you a follow-up question.";
};

export async function askTutor({ message, history = [], level = "A1" }) {
  if (!supabase) return { reply: demoReply(message), mode: "demo" };
  const { data, error } = await supabase.functions.invoke("tutor", {
    body: { message, history: history.slice(-8), level },
  });
  if (error?.context?.status === 429) return { reply: "Өнөөдрийн AI багшийн 5 асуултын хязгаарт хүрлээ. Маргааш дахин ярилцъя! 🌙", mode: "limited", limitReached: true };
  if (error) {
    const status = error.context?.status;
    console.error("[tutor] Edge Function request failed", { status, name: error.name, message: error.message });
    if (status === 401 || status === 403) return { reply: "AI багшийг ашиглахын тулд сурагчийн бүртгэлээр нэвтэрнэ үү.", mode: "error" };
    if (status === 404) return { reply: "AI багшийн сервер хараахан идэвхжээгүй байна. Дараа дахин оролдоно уу.", mode: "error" };
    if (status >= 500 || status === 400) {
      return {
        reply: `AI үйлчилгээний кредит түр дууссан тул одоогоор дасгалын горим ажиллаж байна. Кредит нэмэгдмэгц жинхэнэ AI хариу автоматаар сэргэнэ.\n\n${demoReply(message)}`,
        mode: "fallback",
      };
    }
    return { reply: "Сервертэй холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.", mode: "error" };
  }
  if (!data?.reply) return { reply: "AI сервер хоосон хариу өглөө. Дахин оролдоно уу.", mode: "error" };
  return { reply: data.reply, mode: "ai", used: data.used };
}
