import { supabase } from "./supabase";
import { C } from "./concepts";

export const DEFAULT_SCOPES = { activity: true, scores: true, weak: false };

const label = (c) =>
  c.type === "letter" ? c.up + c.lo : c.type === "word" ? c.en + " — " + c.mn : c.type === "sent" ? c.en : c.q;

// Builds ONLY what the student chose to share with this teacher.
export function buildSummary(s, scopes) {
  const out = { updated: new Date().toISOString() };
  if (scopes.activity) {
    out.activity = { streak: s.streak, xp: s.xp, goal: s.goal, today: s.todayCount, day: s.day, days: s.history || {} };
  }
  if (scopes.scores) {
    out.scores = {
      passed: Object.keys(s.passed),
      learned: Object.keys(s.learned),
      rounds: s.rounds || {},
      skills: Object.fromEntries(Object.entries(s.stats).map(([k, v]) => [k, v.diff])),
      exams: (s.exams || []).slice(0, 8),
    };
  }
  if (scopes.weak) {
    out.weak = Object.keys(s.mistakes)
      .map((k) => C[k.split("|")[1]])
      .filter(Boolean)
      .map(label)
      .slice(0, 12);
  }
  return out;
}

// ---- auth
export const signIn = async (email, password) => {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
};
export const signOut = () => supabase.auth.signOut();

export async function createProfile(uid, name, role) {
  const { error } = await supabase.from("profiles").insert({ id: uid, role, name });
  if (error) throw error;
}
export async function signUp(email, password, name, role) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  if (!data.session) throw new Error("CONFIRM"); // email confirmation is switched on in Supabase
  await createProfile(data.user.id, name, role);
}
export async function getProfile(uid) {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
  if (error) throw error;
  return data;
}

// ---- progress backup (private to the student)
export async function pushState(uid, state) {
  const { error } = await supabase.from("progress").upsert({ student_id: uid, state, updated_at: new Date().toISOString() });
  if (error) throw error;
}
export async function pullState(uid) {
  const { data, error } = await supabase.from("progress").select("state").eq("student_id", uid).maybeSingle();
  if (error) throw error;
  return data ? data.state : null;
}

// ---- teacher links
export async function listLinks() {
  const { data, error } = await supabase
    .from("links")
    .select("id, student_id, teacher_id, scopes, summary, student:profiles!links_student_id_fkey(name), teacher:profiles!links_teacher_id_fkey(name)")
    .order("created_at");
  if (error) throw error;
  return data;
}

export async function syncSummaries(uid, state, links) {
  await Promise.all(
    links.filter((l) => l.student_id === uid).map((l) =>
      supabase.from("links").update({ summary: buildSummary(state, l.scopes) }).eq("id", l.id)
    )
  );
}

export async function updateScopes(id, scopes, state) {
  const { error } = await supabase.from("links").update({ scopes, summary: buildSummary(state, scopes) }).eq("id", id);
  if (error) throw error;
}

export async function removeLink(id) {
  const { error } = await supabase.from("links").delete().eq("id", id);
  if (error) throw error;
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid mix-ups
const randomCode = () => {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return [...b].map((x) => ALPHABET[x % ALPHABET.length]).join("");
};

export async function createInvite(uid) {
  await supabase.from("invites").delete().eq("student_id", uid);
  for (let k = 0; k < 5; k++) {
    const code = randomCode();
    const expires = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
    const { error } = await supabase.from("invites").insert({ code, student_id: uid, expires_at: expires });
    if (!error) return { code, expires };
    if (error.code !== "23505") throw error; // 23505 = code already exists, try another
  }
  throw new Error("Код үүсгэж чадсангүй, дахин оролдоно уу");
}

export async function redeemInvite(code) {
  const { data, error } = await supabase.rpc("redeem_invite", { p_code: code.trim().toUpperCase() });
  if (error) throw error;
  return data;
}

export async function updateProfile(uid, updates) {
  const { error } = await supabase.from("profiles").update(updates).eq("id", uid);
  if (error) throw error;
}
