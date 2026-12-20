// Solo se descarga la pista solicitada. Cambiar de relato invalida también
// cualquier intento de reproducción que siga esperando a la red.
export function createNarrator(view = globalThis) {
  let active;
  function stop() {
    if (!active) return;
    const { audio, speech, button, label } = active;
    active = undefined;
    audio.pause();
    if (speech) view.speechSynthesis.cancel();
    button.textContent = label;
  }
  function toggle(button, url, text) {
    const same = active?.button === button;
    stop();
    if (same) return;
    const audio = new view.Audio(url);
    const track = { button, audio, label: button.textContent };
    active = track;
    button.textContent = 'Detener locución';
    const finish = () => {
      if (active !== track) return;
      active = undefined;
      button.textContent = track.label;
    };
    audio.onended = finish;
    audio.play().catch(() => {
      if (active !== track) return;
      try {
        const speech = new view.SpeechSynthesisUtterance(text);
        speech.lang = 'es-ES';
        speech.onend = speech.onerror = finish;
        track.speech = speech;
        view.speechSynthesis.speak(speech);
      } catch {
        finish();
      }
    });
  }
  return { toggle, stop, get playing() { return !!active; } };
}
