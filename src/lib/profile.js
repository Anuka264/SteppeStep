const PROFILE_KEY = "steppestep.profile.v1";
export const DEFAULT_PROFILE = { name: "Сурагч", photo: "", avatar: "🌱", bio: "Англи хэлний аялалд гарлаа ✨", leaderboardOptIn: false };

export function loadLocalProfile() {
  try { return { ...DEFAULT_PROFILE, ...JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}") }; } catch { return DEFAULT_PROFILE; }
}

export function saveLocalProfile(profile) {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { /* storage unavailable */ }
}
