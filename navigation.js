/**
 * Navigation, Progress Tracking & Full-Screen Controller
 */
(function () {
  const config = window.LESSON_CONFIG;
  if (!config) return;

  const currentFile = window.location.pathname.split("/").pop() || config.pages[0].file;
  const currentIndex = Math.max(0, config.pages.findIndex(p => p.file === currentFile));
  const totalPages = config.pages.length;

  const visitedKey = config.storageKeyPrefix + "visited";
  let visited = [];
  try {
    visited = JSON.parse(sessionStorage.getItem(visitedKey) || "[]");
    if (!visited.includes(currentFile)) {
      visited.push(currentFile);
      sessionStorage.setItem(visitedKey, JSON.stringify(visited));
    }
  } catch (e) {
    visited = [currentFile];
  }

  function safeNavigate(targetFile) {
    if (!targetFile) return;
    if (window.LessonSpeech && typeof window.LessonSpeech.stop === "function") {
      window.LessonSpeech.stop();
    }
    window.location.href = targetFile;
  }

  function renderChrome() {
    const subjectEl = document.getElementById("lesson-subject");
    const titleEl = document.getElementById("lesson-title");
    if (subjectEl) subjectEl.textContent = `${config.grade} • ${config.subject}`;
    if (titleEl) titleEl.textContent = config.lessonTitle;

    const stepText = document.getElementById("progress-step-text");
    const percentText = document.getElementById("progress-percent-text");
    const fillEl = document.getElementById("progress-fill");

    const pct = Math.round(((currentIndex + 1) / totalPages) * 100);
    if (stepText) {
      stepText.textContent = `Section ${currentIndex + 1} of ${totalPages}: ${config.pages[currentIndex].title}`;
    }
    if (percentText) {
      percentText.textContent = `${pct}% Complete`;
    }
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
    }

    const dotsContainer = document.getElementById("page-dots");
    if (dotsContainer) {
      dotsContainer.innerHTML = "";
      config.pages.forEach((page, idx) => {
        const dot = document.createElement("a");
        dot.href = page.file;
        dot.className = "page-dot";
        dot.title = `${idx + 1}. ${page.title}`;
        dot.setAttribute("aria-label", `Go to ${page.title}`);
        if (idx === currentIndex) dot.classList.add("active");
        else if (visited.includes(page.file)) dot.classList.add("completed");

        dot.addEventListener("click", (e) => {
          e.preventDefault();
          safeNavigate(page.file);
        });
        dotsContainer.appendChild(dot);
      });
    }

    const btnHome = document.getElementById("btn-home");
    const btnBack = document.getElementById("btn-back");
    const btnNext = document.getElementById("btn-next");

    if (btnHome) {
      btnHome.addEventListener("click", () => safeNavigate(config.pages[0].file));
    }

    if (btnBack) {
      if (currentIndex <= 0) {
        btnBack.disabled = true;
      } else {
        btnBack.disabled = false;
        btnBack.addEventListener("click", () => safeNavigate(config.pages[currentIndex - 1].file));
      }
    }

    if (btnNext) {
      if (currentIndex >= totalPages - 1) {
        btnNext.textContent = "Restart Lesson ↻";
        btnNext.addEventListener("click", () => safeNavigate(config.pages[0].file));
      } else {
        btnNext.addEventListener("click", () => safeNavigate(config.pages[currentIndex + 1].file));
      }
    }

    const btnFullscreen = document.getElementById("btn-fullscreen");
    if (btnFullscreen) {
      btnFullscreen.addEventListener("click", () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      });

      document.addEventListener("fullscreenchange", () => {
        const isFs = Boolean(document.fullscreenElement);
        document.body.classList.toggle("is-fullscreen", isFs);
        btnFullscreen.textContent = isFs ? "Exit Full Screen" : "Full Screen";
      });
    }
  }

  window.addEventListener("beforeunload", () => {
    if (window.LessonSpeech) window.LessonSpeech.stop();
  });
  window.addEventListener("pagehide", () => {
    if (window.LessonSpeech) window.LessonSpeech.stop();
  });

  document.addEventListener("DOMContentLoaded", renderChrome);

  window.LessonNav = {
    navigateTo: safeNavigate,
    currentIndex,
    totalPages
  };
})();
