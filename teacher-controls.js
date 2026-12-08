/**
 * Two Teaching Modes Controller:
 * - Mode A: Teacher-Led Presentation
 * - Mode B: Independent Student Learning
 */
(function () {
  const config = window.LESSON_CONFIG || { storageKeyPrefix: "ilj_" };
  const modeStorageKey = config.storageKeyPrefix + "mode";

  let currentMode = "student";
  let currentStepIndex = 0;

  function getStoredMode() {
    try {
      return sessionStorage.getItem(modeStorageKey) || "student";
    } catch (e) {
      return "student";
    }
  }

  function setStoredMode(mode) {
    try {
      sessionStorage.setItem(modeStorageKey, mode);
    } catch (e) {}
  }

  function updateStepVisibility() {
    const steps = Array.from(document.querySelectorAll(".teacher-step"));
    const promptBox = document.getElementById("teacher-step-prompt");
    const stepCounter = document.getElementById("teacher-step-counter");

    if (currentMode !== "teacher") {
      steps.forEach(s => s.classList.add("revealed"));
      if (promptBox) promptBox.classList.remove("visible");
      return;
    }

    steps.forEach((step, idx) => {
      if (idx <= currentStepIndex) {
        step.classList.add("revealed");
      } else {
        step.classList.remove("revealed");
      }
    });

    if (stepCounter) {
      const shown = Math.min(currentStepIndex + 1, steps.length);
      stepCounter.textContent = steps.length > 0 ? `Part ${shown} of ${steps.length} revealed` : "All content visible";
    }

    if (promptBox) {
      if (steps.length > 0 && currentStepIndex < steps.length - 1) {
        promptBox.classList.add("visible");
      } else {
        promptBox.classList.remove("visible");
      }
    }
  }

  function applyMode(mode) {
    currentMode = mode;
    setStoredMode(mode);

    document.body.classList.remove("mode-teacher", "mode-student");
    document.body.classList.add(mode === "teacher" ? "mode-teacher" : "mode-student");

    const btnTeacher = document.getElementById("btn-mode-teacher");
    const btnStudent = document.getElementById("btn-mode-student");
    if (btnTeacher) btnTeacher.classList.toggle("active", mode === "teacher");
    if (btnStudent) btnStudent.classList.toggle("active", mode === "student");

    currentStepIndex = 0;
    updateStepVisibility();
  }

  function revealNextStep() {
    const steps = document.querySelectorAll(".teacher-step");
    if (currentStepIndex < steps.length - 1) {
      currentStepIndex++;
      updateStepVisibility();
    }
  }

  function revealAllSteps() {
    const steps = document.querySelectorAll(".teacher-step");
    currentStepIndex = Math.max(0, steps.length - 1);
    updateStepVisibility();
  }

  function togglePresentationPause(paused) {
    const overlay = document.getElementById("pause-overlay");
    if (!overlay) return;
    if (paused) {
      if (window.LessonSpeech) window.LessonSpeech.pause();
      overlay.classList.add("active");
    } else {
      overlay.classList.remove("active");
    }
  }

  function init() {
    const btnTeacher = document.getElementById("btn-mode-teacher");
    const btnStudent = document.getElementById("btn-mode-student");
    const btnRevealNext = document.getElementById("btn-teacher-next-step");
    const btnRevealNextInline = document.getElementById("btn-teacher-next-step-inline");
    const btnRevealAll = document.getElementById("btn-teacher-reveal-all");
    const btnPauseLesson = document.getElementById("btn-teacher-pause");
    const btnResumeLesson = document.getElementById("btn-teacher-resume");

    if (btnTeacher) btnTeacher.addEventListener("click", () => applyMode("teacher"));
    if (btnStudent) btnStudent.addEventListener("click", () => applyMode("student"));
    if (btnRevealNext) btnRevealNext.addEventListener("click", revealNextStep);
    if (btnRevealNextInline) btnRevealNextInline.addEventListener("click", revealNextStep);
    if (btnRevealAll) btnRevealAll.addEventListener("click", revealAllSteps);
    if (btnPauseLesson) btnPauseLesson.addEventListener("click", () => togglePresentationPause(true));
    if (btnResumeLesson) btnResumeLesson.addEventListener("click", () => togglePresentationPause(false));

    applyMode(getStoredMode());
  }

  document.addEventListener("DOMContentLoaded", init);
})();
