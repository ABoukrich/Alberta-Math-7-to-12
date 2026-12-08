/**
 * Offline-Capable Text-to-Speech (TTS) Engine
 * - Strictly prioritizes Google UK English Male, then any British English (en-GB) male voice
 *   (explicitly excluding female voices unless no male/GB voice exists offline).
 * - Never displays voice or reader names in the UI (speaker icon + controls only).
 * - Tracks exact character offset so PAUSE and RESUME continue from the exact paused position.
 * - Immediately stops audio on page navigation.
 */
(function () {
  const synth = window.speechSynthesis;
  let selectedVoice = null;
  let isFallbackVoice = false;

  let fullText = "";
  let currentCharOffset = 0;
  let state = "IDLE"; // IDLE | PLAYING | PAUSED
  let utterance = null;

  let btnPlay, btnPause, btnResume, btnStop, btnRestart, statusEl, noticeEl;

  function selectBestVoice() {
    if (!synth) return;
    const voices = synth.getVoices();
    if (!voices || voices.length === 0) return;

    // 1. Exact priority: Google UK English Male
    let voice = voices.find(v => /google uk english male/i.test(v.name));

    // 2. Priority: Any en-GB male voice (exclude female)
    if (!voice) {
      voice = voices.find(v =>
        /^en[-_]GB$/i.test(v.lang) &&
        /(male|daniel|arthur|oliver|ryan|george|harry|alfie|thomas)/i.test(v.name) &&
        !/female/i.test(v.name)
      );
    }

    // 3. Priority: Any non-female en-GB voice
    if (!voice) {
      voice = voices.find(v => /^en[-_]GB$/i.test(v.lang) && !/female/i.test(v.name));
    }

    // 4. Priority: Any male English voice
    if (!voice) {
      voice = voices.find(v =>
        /^en/i.test(v.lang) &&
        /(male|david|mark|daniel|arthur|oliver|guy|alex)/i.test(v.name) &&
        !/female/i.test(v.name)
      );
    }

    // 5. Fallback: Any available English voice
    if (!voice) {
      voice = voices.find(v => /^en/i.test(v.lang)) || voices[0];
    }

    isFallbackVoice = !voice || !/google uk english male/i.test(voice.name);
    selectedVoice = voice;
    updateFallbackNotice();
  }

  function updateFallbackNotice() {
    if (!noticeEl) return;
    if (!synth) {
      noticeEl.textContent = "Text-to-speech is not supported in this browser.";
      noticeEl.classList.add("visible");
      return;
    }
    if (isFallbackVoice) {
      noticeEl.textContent = "Offline fallback active: Using local device voice (Google UK Male voice requires online Chrome voice pack).";
      noticeEl.classList.add("visible");
    } else {
      noticeEl.classList.remove("visible");
    }
  }

  function extractReadableText() {
    const target = document.getElementById("readable-content");
    if (!target) return "";
    const clone = target.cloneNode(true);
    clone.querySelectorAll(".no-read, button, script, style, .teacher-step:not(.revealed)").forEach(el => el.remove());
    let text = clone.innerText
      .replace(/x²/g, "x squared")
      .replace(/x³/g, "x cubed")
      .replace(/y²/g, "y squared")
      .replace(/−/g, " minus ")
      .replace(/\s+/g, " ")
      .trim();
    return text;
  }

  function updateControlsUI() {
    if (!btnPlay) return;
    btnPlay.disabled = (state === "PLAYING");
    btnPause.disabled = (state !== "PLAYING");
    btnResume.disabled = (state !== "PAUSED");
    btnStop.disabled = (state === "IDLE");
    btnRestart.disabled = (state === "IDLE" && currentCharOffset === 0);

    if (statusEl) {
      if (state === "PLAYING") statusEl.textContent = "Reading lesson aloud...";
      else if (state === "PAUSED") statusEl.textContent = "Paused (will resume from exact position)";
      else statusEl.textContent = "Ready to read";
    }
  }

  function speakFromOffset(offset) {
    if (!synth) return;
    fullText = extractReadableText();
    if (!fullText) return;

    synth.cancel();

    const safeOffset = Math.max(0, Math.min(offset, fullText.length));
    const remainingText = fullText.slice(safeOffset);

    if (!remainingText.trim()) {
      state = "IDLE";
      currentCharOffset = 0;
      updateControlsUI();
      return;
    }

    utterance = new SpeechSynthesisUtterance(remainingText);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.lang = "en-GB";
    utterance.rate = 0.95;
    utterance.pitch = 0.98;

    utterance.onboundary = function (event) {
      if (typeof event.charIndex === "number") {
        currentCharOffset = safeOffset + event.charIndex;
      }
    };

    utterance.onend = function () {
      if (state === "PLAYING") {
        state = "IDLE";
        currentCharOffset = 0;
        updateControlsUI();
      }
    };

    utterance.onerror = function (e) {
      if (e.error !== "interrupted" && e.error !== "canceled") {
        state = "IDLE";
        updateControlsUI();
      }
    };

    state = "PLAYING";
    updateControlsUI();
    synth.speak(utterance);
  }

  function play() {
    if (state === "PAUSED") {
      resume();
      return;
    }
    currentCharOffset = 0;
    speakFromOffset(0);
  }

  function pause() {
    if (state !== "PLAYING" || !synth) return;
    state = "PAUSED";
    synth.cancel();
    updateControlsUI();
  }

  function resume() {
    if (state !== "PAUSED") return;
    speakFromOffset(currentCharOffset);
  }

  function stop() {
    if (synth) synth.cancel();
    state = "IDLE";
    currentCharOffset = 0;
    updateControlsUI();
  }

  function restart() {
    if (synth) synth.cancel();
    currentCharOffset = 0;
    speakFromOffset(0);
  }

  function speakSnippet(text) {
    if (!synth || !text) return;
    if (state === "PLAYING") pause();

    const snippetUtterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) snippetUtterance.voice = selectedVoice;
    snippetUtterance.lang = "en-GB";
    snippetUtterance.rate = 0.95;
    snippetUtterance.pitch = 0.98;
    synth.speak(snippetUtterance);
  }

  function init() {
    btnPlay = document.getElementById("tts-play");
    btnPause = document.getElementById("tts-pause");
    btnResume = document.getElementById("tts-resume");
    btnStop = document.getElementById("tts-stop");
    btnRestart = document.getElementById("tts-restart");
    statusEl = document.getElementById("tts-status");
    noticeEl = document.getElementById("tts-notice");

    if (!btnPlay) return;

    selectBestVoice();
    if (synth && typeof synth.onvoiceschanged !== "undefined") {
      synth.onvoiceschanged = selectBestVoice;
    }

    btnPlay.addEventListener("click", play);
    btnPause.addEventListener("click", pause);
    btnResume.addEventListener("click", resume);
    btnStop.addEventListener("click", stop);
    btnRestart.addEventListener("click", restart);

    updateControlsUI();
  }

  document.addEventListener("DOMContentLoaded", init);

  window.LessonSpeech = {
    play,
    pause,
    resume,
    stop,
    restart,
    speakSnippet
  };
})();
