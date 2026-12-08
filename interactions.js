/**
 * Interactive Classroom Components for Grade 8 Polynomials:
 * - Click-to-Reveal Answers & Step-by-Step Solutions
 * - Interactive Diagrams (Hotspots)
 * - Interactive Algebra Tile Sandbox (Page 04)
 * - Visual Tile Addition & Subtraction Stepper (Page 05)
 * - Build-the-Polynomial Target Tile Challenge (Page 06)
 * - Instant-Feedback Multiple Choice Questions + Live Mastery Score Tracker (Page 09)
 * - Accessible Drag-and-Drop / Click-to-Match Classification (Page 08)
 */
(function () {
  function createTileElement(key) {
    const specs = {
      posX2: { label: "+x²", w: 54, h: 54, bg: "#2563eb" },
      negX2: { label: "−x²", w: 54, h: 54, bg: "#dc2626" },
      posX:  { label: "+x",  w: 24, h: 54, bg: "#2563eb" },
      negX:  { label: "−x",  w: 24, h: 54, bg: "#dc2626" },
      pos1:  { label: "+1",  w: 26, h: 26, bg: "#2563eb" },
      neg1:  { label: "−1",  w: 26, h: 26, bg: "#dc2626" }
    };
    const s = specs[key];
    const tile = document.createElement("div");
    tile.style.width = `${s.w}px`;
    tile.style.height = `${s.h}px`;
    tile.style.backgroundColor = s.bg;
    tile.style.color = "#ffffff";
    tile.style.fontWeight = "700";
    tile.style.fontSize = "0.8rem";
    tile.style.display = "inline-flex";
    tile.style.alignItems = "center";
    tile.style.justifyContent = "center";
    tile.style.borderRadius = "4px";
    tile.style.boxShadow = "0 1px 2px rgba(0,0,0,0.2)";
    tile.textContent = s.label;
    return tile;
  }

  function formatPolynomialFromCounts(c) {
    const x2 = c.posX2 - c.negX2;
    const x = c.posX - c.negX;
    const ones = c.pos1 - c.neg1;
    const parts = [];

    if (x2 !== 0) {
      if (x2 === 1) parts.push("x²");
      else if (x2 === -1) parts.push("−x²");
      else parts.push(`${x2 < 0 ? "−" + Math.abs(x2) : x2}x²`);
    }
    if (x !== 0) {
      const sign = parts.length > 0 ? (x > 0 ? " + " : " − ") : (x < 0 ? "−" : "");
      const mag = Math.abs(x) === 1 ? "" : Math.abs(x);
      parts.push(`${sign}${mag}x`);
    }
    if (ones !== 0) {
      const sign = parts.length > 0 ? (ones > 0 ? " + " : " − ") : (ones < 0 ? "−" : "");
      parts.push(`${sign}${Math.abs(ones)}`);
    }
    return parts.length > 0 ? parts.join("") : "0";
  }

  // 1. Reveal Answer / Step-by-Step Toggle
  function initRevealButtons() {
    document.querySelectorAll("[data-reveal-target]").forEach(btn => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-reveal-target");
        const panel = document.getElementById(targetId);
        if (!panel) return;
        const isOpen = panel.classList.toggle("open");
        const showLabel = btn.getAttribute("data-show-label") || "Reveal Answer";
        const hideLabel = btn.getAttribute("data-hide-label") || "Hide Answer";
        btn.textContent = isOpen ? hideLabel : showLabel;
      });
    });
  }

  // 2. Interactive Diagram Hotspots
  function initInteractiveDiagrams() {
    document.querySelectorAll(".diagram-hotspot").forEach(spot => {
      spot.setAttribute("tabindex", "0");
      spot.setAttribute("role", "button");

      const activate = () => {
        const title = spot.getAttribute("data-part-title") || "Component";
        const desc = spot.getAttribute("data-part-desc") || "";
        const targetBoxId = spot.getAttribute("data-info-box") || "diagram-info-box";
        const box = document.getElementById(targetBoxId);
        if (box) {
          box.innerHTML = `<strong>${title}</strong><p class="mt-1">${desc}</p>`;
        }
      };

      spot.addEventListener("click", activate);
      spot.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  // 3. Multiple Choice Questions + Optional Live Mastery Score Summary
  function initQuizzes() {
    const blocks = Array.from(document.querySelectorAll(".quiz-block"));
    const scoreDisplay = document.getElementById("quiz-score-display");
    const results = new Map();

    function updateScoreSummary() {
      if (!scoreDisplay) return;
      const total = blocks.length;
      let correctCount = 0;
      results.forEach(val => { if (val === true) correctCount++; });
      scoreDisplay.textContent = `Current Score: ${correctCount} / ${total} (${Math.round((correctCount / total) * 100)}%)`;
    }

    blocks.forEach((block, idx) => {
      const options = Array.from(block.querySelectorAll(".quiz-option"));
      const checkBtn = block.querySelector(".btn-check-answer");
      const retryBtn = block.querySelector(".btn-retry-question");
      const feedbackEl = block.querySelector(".feedback-banner");
      let selectedBtn = null;

      options.forEach(opt => {
        opt.addEventListener("click", () => {
          if (opt.disabled) return;
          options.forEach(o => o.classList.remove("selected"));
          opt.classList.add("selected");
          selectedBtn = opt;
        });
      });

      if (checkBtn) {
        checkBtn.addEventListener("click", () => {
          if (!selectedBtn) {
            feedbackEl.className = "feedback-banner visible error";
            feedbackEl.textContent = "Please select an option first before checking your answer.";
            return;
          }

          const isCorrect = selectedBtn.getAttribute("data-correct") === "true";
          const explanation = selectedBtn.getAttribute("data-feedback") || "";

          options.forEach(o => {
            o.disabled = true;
            if (o.getAttribute("data-correct") === "true") {
              o.classList.add("correct");
            }
          });

          if (isCorrect) {
            selectedBtn.classList.add("correct");
            feedbackEl.className = "feedback-banner visible success";
            feedbackEl.innerHTML = `<strong>Correct!</strong> ${explanation}`;
            results.set(idx, true);
          } else {
            selectedBtn.classList.add("incorrect");
            feedbackEl.className = "feedback-banner visible error";
            feedbackEl.innerHTML = `<strong>Not quite.</strong> ${explanation}`;
            results.set(idx, false);
            if (retryBtn) retryBtn.style.display = "inline-flex";
          }
          checkBtn.disabled = true;
          updateScoreSummary();
        });
      }

      if (retryBtn) {
        retryBtn.addEventListener("click", () => {
          selectedBtn = null;
          options.forEach(o => {
            o.disabled = false;
            o.classList.remove("selected", "correct", "incorrect");
          });
          feedbackEl.className = "feedback-banner";
          feedbackEl.textContent = "";
          if (checkBtn) checkBtn.disabled = false;
          retryBtn.style.display = "none";
          results.delete(idx);
          updateScoreSummary();
        });
      }
    });

    updateScoreSummary();
  }

  // 4. Accessible Drag-and-Drop + Click-to-Match Activity
  function initMatchingActivities() {
    document.querySelectorAll(".matching-activity").forEach(container => {
      const draggables = Array.from(container.querySelectorAll(".match-item"));
      const targets = Array.from(container.querySelectorAll(".match-target"));
      const feedbackEl = container.querySelector(".feedback-banner");
      let selectedTerm = null;
      let matchedCount = 0;

      function attemptMatch(termEl, targetEl) {
        if (!termEl || !targetEl || termEl.classList.contains("matched") || targetEl.classList.contains("matched")) {
          return;
        }
        const termKey = termEl.getAttribute("data-match");
        const targetKey = targetEl.getAttribute("data-match");

        if (termKey === targetKey) {
          termEl.classList.remove("selected");
          termEl.classList.add("matched");
          termEl.setAttribute("draggable", "false");
          targetEl.classList.add("matched");
          targetEl.innerHTML = `<strong>✓ ${termEl.innerHTML}</strong><span>${targetEl.getAttribute("data-desc")}</span>`;
          selectedTerm = null;
          matchedCount++;

          if (matchedCount === draggables.length && feedbackEl) {
            feedbackEl.className = "feedback-banner visible success";
            feedbackEl.innerHTML = "<strong>Excellent work!</strong> All polynomials and tile models have been matched accurately.";
          } else if (feedbackEl) {
            feedbackEl.className = "feedback-banner visible success";
            feedbackEl.textContent = `Good match! ${matchedCount} of ${draggables.length} matched.`;
          }
        } else {
          if (feedbackEl) {
            feedbackEl.className = "feedback-banner visible error";
            feedbackEl.textContent = "That match does not fit. Count the tiles or terms carefully and try again.";
          }
        }
      }

      draggables.forEach(item => {
        item.setAttribute("draggable", "true");
        item.addEventListener("dragstart", (e) => {
          selectedTerm = item;
          e.dataTransfer.setData("text/plain", item.getAttribute("data-match"));
        });
        item.addEventListener("click", () => {
          if (item.classList.contains("matched")) return;
          draggables.forEach(d => d.classList.remove("selected"));
          item.classList.add("selected");
          selectedTerm = item;
        });
      });

      targets.forEach(target => {
        target.addEventListener("dragover", (e) => {
          e.preventDefault();
          target.classList.add("drag-over");
        });
        target.addEventListener("dragleave", () => {
          target.classList.remove("drag-over");
        });
        target.addEventListener("drop", (e) => {
          e.preventDefault();
          target.classList.remove("drag-over");
          attemptMatch(selectedTerm, target);
        });
        target.addEventListener("click", () => {
          attemptMatch(selectedTerm, target);
        });
      });
    });
  }

  // 5. Interactive Algebra Tile Sandbox (Page 04)
  function initAlgebraTileSandbox() {
    const sandbox = document.getElementById("tile-sandbox");
    if (!sandbox) return;

    const counts = { posX2: 1, negX2: 1, posX: 3, negX: 1, pos1: 2, neg1: 3 };
    const matEl = document.getElementById("tile-mat");
    const exprEl = document.getElementById("tile-expression");
    const msgEl = document.getElementById("tile-msg");

    function renderTiles() {
      matEl.innerHTML = "";
      ["posX2", "negX2", "posX", "negX", "pos1", "neg1"].forEach(k => {
        for (let i = 0; i < counts[k]; i++) {
          matEl.appendChild(createTileElement(k));
        }
      });
      exprEl.textContent = formatPolynomialFromCounts(counts);
    }

    sandbox.querySelectorAll("[data-add-tile]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.getAttribute("data-add-tile");
        if (counts[k] < 6) {
          counts[k]++;
          msgEl.textContent = "";
          renderTiles();
        }
      });
    });

    const btnZero = document.getElementById("btn-remove-zero-pairs");
    if (btnZero) {
      btnZero.addEventListener("click", () => {
        const zX2 = Math.min(counts.posX2, counts.negX2);
        const zX = Math.min(counts.posX, counts.negX);
        const z1 = Math.min(counts.pos1, counts.neg1);
        const totalRemoved = zX2 + zX + z1;

        counts.posX2 -= zX2; counts.negX2 -= zX2;
        counts.posX -= zX;   counts.negX -= zX;
        counts.pos1 -= z1;   counts.neg1 -= z1;

        renderTiles();
        msgEl.textContent = totalRemoved > 0
          ? `Removed ${totalRemoved} zero pair(s)! Notice the net polynomial expression stayed identical.`
          : "No zero pairs (+ and − of the same size) remain on the mat.";
      });
    }

    const btnReset = document.getElementById("btn-reset-tiles");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        counts.posX2 = 1; counts.negX2 = 1;
        counts.posX = 3;  counts.negX = 1;
        counts.pos1 = 2;  counts.neg1 = 3;
        msgEl.textContent = "Mat reset to initial model with zero pairs.";
        renderTiles();
      });
    }

    renderTiles();
  }

  // 6. Visual Tile Subtraction Stepper (Page 05)
  function initTileSubtractionDemo() {
    const demo = document.getElementById("tile-sub-demo");
    if (!demo) return;

    const matA = document.getElementById("sub-mat-a");
    const matB = document.getElementById("sub-mat-b");
    const labelB = document.getElementById("sub-mat-b-label");
    const statusText = document.getElementById("sub-demo-status");
    const btnStep1 = document.getElementById("btn-sub-step1");
    const btnStep2 = document.getElementById("btn-sub-step2");
    const btnReset = document.getElementById("btn-sub-reset");

    function renderInitial() {
      matA.innerHTML = "";
      ["posX2", "posX2", "negX", "pos1", "pos1", "pos1"].forEach(k => matA.appendChild(createTileElement(k)));

      matB.innerHTML = "";
      ["posX2", "negX", "negX", "pos1"].forEach(k => matB.appendChild(createTileElement(k)));

      labelB.textContent = "Second Polynomial to Subtract: (x² − 2x + 1)";
      statusText.textContent = "Step 0: Both polynomials are modelled on separate mats.";
      btnStep1.disabled = false;
      btnStep2.disabled = true;
    }

    btnStep1.addEventListener("click", () => {
      matB.innerHTML = "";
      // Flipped signs: (-x^2 + 2x - 1)
      ["negX2", "posX", "posX", "neg1"].forEach(k => matB.appendChild(createTileElement(k)));
      labelB.textContent = "Flipped to Opposite Polynomial: (−x² + 2x − 1)";
      statusText.textContent = "Step 1: Every tile in the second polynomial was flipped to its opposite colour!";
      btnStep1.disabled = true;
      btnStep2.disabled = false;
    });

    btnStep2.addEventListener("click", () => {
      matA.innerHTML = "";
      // Combined net result: x^2 + x + 2
      ["posX2", "posX", "pos1", "pos1"].forEach(k => matA.appendChild(createTileElement(k)));
      matB.innerHTML = "<em style='color:#475569;font-size:0.9rem;'>Combined into Mat 1 &amp; zero pairs removed!</em>";
      statusText.innerHTML = "Step 2 Complete! Zero pairs cancelled out, leaving <strong>x² + x + 2</strong>.";
      btnStep2.disabled = true;
    });

    btnReset.addEventListener("click", renderInitial);
    renderInitial();
  }

  // 7. Build-the-Polynomial Target Tile Challenge (Page 06)
  function initTileBuilderChallenge() {
    const builder = document.getElementById("tile-builder-challenge");
    if (!builder) return;

    const challenges = [
      { prompt: "2x² − 3x + 1", targetX2: 2, targetX: -3, target1: 1, hint: "Use 2 blue x² tiles, 3 red −x tiles, and 1 blue +1 tile." },
      { prompt: "−x² + 2x − 4", targetX2: -1, targetX: 2, target1: -4, hint: "Use 1 red −x² tile, 2 blue +x tiles, and 4 red −1 tiles." },
      { prompt: "3x² − 2", targetX2: 3, targetX: 0, target1: -2, hint: "Notice there is NO x term! Use 3 blue +x² tiles and 2 red −1 tiles." },
      { prompt: "−2x² − x + 3", targetX2: -2, targetX: -1, target1: 3, hint: "Use 2 red −x² tiles, 1 red −x tile, and 3 blue +1 tiles." }
    ];

    let currentIdx = 0;
    let counts = { posX2: 0, negX2: 0, posX: 0, negX: 0, pos1: 0, neg1: 0 };

    const promptEl = document.getElementById("builder-target-expr");
    const matEl = document.getElementById("builder-mat");
    const liveExprEl = document.getElementById("builder-live-expr");
    const feedbackEl = document.getElementById("builder-feedback");
    const counterEl = document.getElementById("builder-counter");
    const btnNextChallenge = document.getElementById("btn-builder-next");

    function loadChallenge(idx) {
      currentIdx = idx;
      counts = { posX2: 0, negX2: 0, posX: 0, negX: 0, pos1: 0, neg1: 0 };
      promptEl.textContent = challenges[currentIdx].prompt;
      counterEl.textContent = `Challenge ${currentIdx + 1} of ${challenges.length}`;
      feedbackEl.className = "feedback-banner";
      feedbackEl.textContent = "";
      btnNextChallenge.style.display = "none";
      render();
    }

    function render() {
      matEl.innerHTML = "";
      ["posX2", "negX2", "posX", "negX", "pos1", "neg1"].forEach(k => {
        for (let i = 0; i < counts[k]; i++) {
          matEl.appendChild(createTileElement(k));
        }
      });
      liveExprEl.textContent = formatPolynomialFromCounts(counts);
    }

    builder.querySelectorAll("[data-b-add]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.getAttribute("data-b-add");
        if (counts[k] < 6) {
          counts[k]++;
          render();
        }
      });
    });

    document.getElementById("btn-builder-clear").addEventListener("click", () => {
      counts = { posX2: 0, negX2: 0, posX: 0, negX: 0, pos1: 0, neg1: 0 };
      feedbackEl.className = "feedback-banner";
      render();
    });

    document.getElementById("btn-builder-check").addEventListener("click", () => {
      const ch = challenges[currentIdx];
      const netX2 = counts.posX2 - counts.negX2;
      const netX = counts.posX - counts.negX;
      const net1 = counts.pos1 - counts.neg1;

      if (netX2 === ch.targetX2 && netX === ch.targetX && net1 === ch.target1) {
        feedbackEl.className = "feedback-banner visible success";
        feedbackEl.innerHTML = `<strong>Spot on!</strong> Your algebra tiles accurately represent <span class="math-expr">${ch.prompt}</span>.`;
        if (currentIdx < challenges.length - 1) {
          btnNextChallenge.style.display = "inline-flex";
        }
      } else {
        feedbackEl.className = "feedback-banner visible error";
        feedbackEl.innerHTML = `<strong>Not quite yet.</strong> Your mat currently shows <strong>${formatPolynomialFromCounts(counts)}</strong>. Hint: ${ch.hint}`;
      }
    });

    btnNextChallenge.addEventListener("click", () => {
      loadChallenge((currentIdx + 1) % challenges.length);
    });

    loadChallenge(0);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initRevealButtons();
    initInteractiveDiagrams();
    initQuizzes();
    initMatchingActivities();
    initAlgebraTileSandbox();
    initTileSubtractionDemo();
    initTileBuilderChallenge();
  });
})();
