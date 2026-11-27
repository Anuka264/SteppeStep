let voiceListener = null;

function speakNow(text, synth) {
  const utterance = new window.SpeechSynthesisUtterance(String(text));
  const voices = synth.getVoices();
  const english = voices.find((voice) => /^en(?:-|_)/i.test(voice.lang));
  utterance.lang = english?.lang || "en-US";
  utterance.voice = english || null;
  utterance.rate = 0.85;
  utterance.volume = 1;

  // Mobile Safari and some Android browsers can ignore a speak() call that
  // immediately follows cancel(). Resuming and deferring one tick makes the
  // speaker buttons reliable after a touch interaction.
  synth.cancel();
  synth.resume?.();
  window.setTimeout(() => {
    synth.resume?.();
    synth.speak(utterance);
  }, 0);
}

export function say(text) {
  try {
    if (typeof window === "undefined" || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
    const synth = window.speechSynthesis;
    if (voiceListener) synth.removeEventListener("voiceschanged", voiceListener);
    voiceListener = null;
    if (synth.getVoices().length) {
      speakNow(text, synth);
      return true;
    }

    // Voices are loaded asynchronously on many phones. Wait briefly for the
    // first voiceschanged event, with a timeout fallback for browsers that do
    // not dispatch the event consistently.
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      synth.removeEventListener("voiceschanged", finish);
      voiceListener = null;
      speakNow(text, synth);
    };
    voiceListener = finish;
    synth.addEventListener("voiceschanged", finish, { once: true });
    window.setTimeout(finish, 300);
    return true;
  } catch {
    return false;
  }
}
