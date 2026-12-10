/* TIKAY Smart — Voz (Web Speech API) con fallback silencioso */

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let listening = false;

export function isVoiceSupported() {
  return !!SpeechRecognition;
}

export function startListening(onResult, onEnd, lang = "es-PE") {
  if (!SpeechRecognition) {
    onEnd && onEnd(new Error("No voice support"));
    return;
  }
  stopListening();
  recognition = new SpeechRecognition();
  recognition.lang = lang;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    onResult && onResult(transcript);
  };

  recognition.onerror = (event) => {
    console.warn("STT error", event.error);
    onEnd && onEnd(new Error(event.error || "voice_error"));
  };

  recognition.onend = () => {
    listening = false;
    recognition = null;
    onEnd && onEnd(null);
  };

  try {
    recognition.start();
    listening = true;
  } catch (e) {
    listening = false;
    onEnd && onEnd(e);
  }
}

export function stopListening() {
  if (recognition) {
    try { recognition.stop(); } catch (e) {}
    recognition = null;
  }
  listening = false;
}

export function isListening() {
  return listening;
}
