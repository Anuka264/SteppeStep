import { supabase } from "./supabase";
import { C } from "./concepts";
import { vocabularyCounts } from "./vocabulary";

export const DEFAULT_SCOPES = { activity: true, scores: true, weak: false };

const label = (c) =>
  c.type === "letter" ? c.up + c.lo : c.type === "word" ? c.en + " — " + c.mn : c.type === "sent" ? c.en : c.q;

// Builds ONLY what the student chose to share with this teacher.
export function buildSummary(s, scopes) {
  const out = { updated: new Date().toISOString() };
  if (scopes.activity) {
    out.activity = {
      streak: s.streak,
      xp: s.xp,
      goal: s.goal,
      today: s.todayCount,
      todayXp: s.todayXp || 0,
      day: s.day,
      days: s.history || {},
      activeDays: Object.keys(s.activeDays || {}).length,
      gamesPlayed: s.gamesPlayed || 0,
      dailyTasks: s.dailyTasks || {},
      readingProgress: s.readingProgress || {},
    };
  }
  if (scopes.scores) {
    out.scores = {
      passed: Object.keys(s.passed),
      learned: Object.keys(s.learned),
      rounds: s.rounds || {},
      // Preserve proficiency evidence for the teacher. `diff` remains an
      // internal adaptive value and is no longer shown as CEFR stars.
      skills: s.stats,
      vocabulary: vocabularyCounts(s),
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

// Sensitive account changes require the current password, even when the
// browser still has a valid session (for example on a shared phone).
export async function verifyPassword(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error("Одоогийн нууц үг буруу байна");
}

export async function changeEmail(currentEmail, nextEmail, password) {
  const email = nextEmail.trim().toLowerCase();
  if (!email || !email.includes("@")) throw new Error("Шинэ имэйл хаягаа зөв оруулна уу");
  if (email === String(currentEmail || "").trim().toLowerCase()) throw new Error("Шинэ имэйл одоогийнхоос өөр байх ёстой");
  await verifyPassword(currentEmail, password);
  const { error } = await supabase.auth.updateUser({ email });
  if (error) throw error;
}

export async function deleteAccount(currentEmail, password) {
  await verifyPassword(currentEmail, password);
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
}

export async function setLeaderboardOptIn(optIn, avatar = "🌱") {
  const preference = {
    p_opt_in: !!optIn,
    p_avatar: String(avatar || "🌱").slice(0, 16),
  };
  const { error } = await supabase.rpc("set_leaderboard_opt_in", preference);
  if (!error) return;

  // Fallback for a production database that has the columns but not the RPC.
  // RLS still restricts this update to the signed-in user's own profile.
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData?.user?.id;
  if (!userId) throw error;
  const { error: fallbackError } = await supabase.from("profiles").update({
    leaderboard_opt_in: !!optIn,
    leaderboard_avatar: preference.p_avatar,
  }).eq("id", userId);
  if (fallbackError) throw error;
}

export async function syncLeaderboardPreference(optIn, avatar = "🌱") {
  await setLeaderboardOptIn(optIn, avatar);
  try {
    await syncLeaderboardProgress();
  } catch (error) {
    console.warn("Leaderboard XP sync unavailable", error);
  }
}

export async function syncLeaderboardProgress() {
  const { error } = await supabase.rpc("sync_leaderboard_progress");
  if (error) throw error;
}

export async function getLeaderboard() {
  const { data, error } = await supabase.rpc("get_leaderboard");
  if (error) throw error;
  return data || [];
}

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
export async function pushState(uid, state, { normalize = true } = {}) {
  const { error } = await supabase.from("progress").upsert({ student_id: uid, state, updated_at: new Date().toISOString() });
  if (error) throw error;
  // Ranking is derived from the authoritative progress row. Wait for this
  // small follow-up so a completed XP save is reflected before sync finishes.
  try {
    await syncLeaderboardProgress();
  } catch (leaderboardError) {
    // Older projects without the optional RPC still keep the normal progress
    // backup; the leaderboard simply catches up on the next refresh.
    console.warn("Leaderboard sync unavailable", leaderboardError);
  }
  // Keep small, queryable copies in sync for reports and the future teacher view.
  // The JSON backup above remains authoritative, so an older database that has
  // not run the optional migration still works normally.
  if (normalize) await syncNormalizedState(uid, state);
}
export async function pullState(uid) {
  const { data, error } = await supabase.from("progress").select("state").eq("student_id", uid).maybeSingle();
  if (error) throw error;
  return data ? data.state : null;
}

let normalizedSyncUnavailable = false;

function isMissingNormalizedTable(error) {
  const code = error?.code || "";
  const message = String(error?.message || "").toLowerCase();
  return code === "42P01" || code === "PGRST205" || message.includes("does not exist") || message.includes("could not find the table");
}

async function syncTable(table, key, uid, rows) {
  const { data: existing, error: readError } = await supabase.from(table).select(key).eq("student_id", uid);
  if (readError) throw readError;

  const keep = new Set(rows.map((row) => row[key]));
  const stale = (existing || []).map((row) => row[key]).filter((value) => !keep.has(value));
  if (stale.length) {
    const { error } = await supabase.from(table).delete().eq("student_id", uid).in(key, stale);
    if (error) throw error;
  }
  if (rows.length) {
    const { error } = await supabase.from(table).upsert(rows, { onConflict: `student_id,${key}` });
    if (error) throw error;
  }
}

// These tables deliberately mirror the private local state instead of becoming
// a second source of truth. They are useful for SQL reports and teacher views.
export async function syncNormalizedState(uid, state) {
  if (normalizedSyncUnavailable) return;
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  const mistakes = Object.entries(state.mistakes || {}).map(([question_key, item]) => ({
    student_id: uid,
    question_key,
    box: item.box || 1,
    due: item.due || today,
    wrong_count: item.wrongCount || 1,
    last_wrong: item.lastWrong || null,
    skill: item.skill || null,
    topic: item.topic || null,
    level: item.level || null,
    updated_at: now,
  }));
  const flashcards = Object.entries(state.flashcards || {}).map(([concept_id, item]) => ({
    student_id: uid,
    concept_id,
    strength: item.strength || 0,
    due: item.due || today,
    seen: item.seen || 0,
    updated_at: now,
  }));
  const exams = (state.exams || []).map((item, index) => ({
    student_id: uid,
    exam_key: item.id || `${item.date || today}-${index}-${item.score || 0}-${item.total || 1}`,
    exam_date: item.date || today,
    milestone: Number(item.milestone) || null,
    score: Math.max(0, Number(item.score) || 0),
    total: Math.max(1, Number(item.total) || 1),
    topics: Array.isArray(item.topics) ? item.topics : [],
  }));

  try {
    await syncTable("mistake_items", "question_key", uid, mistakes);
    await syncTable("flashcard_progress", "concept_id", uid, flashcards);
    await syncTable("exam_results", "exam_key", uid, exams);
  } catch (error) {
    if (isMissingNormalizedTable(error)) {
      normalizedSyncUnavailable = true;
      console.warn("Supabase progress tables are not installed yet; JSON backup is still active.");
      return;
    }
    throw error;
  }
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
  const results = await Promise.all(
    links.filter((l) => l.student_id === uid).map((l) =>
      supabase.from("links").update({ summary: buildSummary(state, l.scopes) }).eq("id", l.id)
    )
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw failed.error;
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
