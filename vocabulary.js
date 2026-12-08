/**
 * Clickable Vocabulary System - Grade 8 Polynomials (Alberta Curriculum)
 */
(function () {
  window.LESSON_VOCABULARY = Object.assign({
    "polynomial": {
      term: "Polynomial",
      definition: "An algebraic expression made up of one or more terms connected by addition or subtraction, where variable exponents are whole numbers (0, 1, 2, ...).",
      example: "Example: 3x² − 4x + 7 is a polynomial with three terms."
    },
    "term": {
      term: "Term",
      definition: "A single number, a variable, or the product of numbers and variables separated by + or − signs in an expression.",
      example: "Example: In 5x² + 2x − 9, the three terms are 5x², 2x, and −9."
    },
    "coefficient": {
      term: "Coefficient",
      definition: "The numerical factor that multiplies a variable in a term (including its + or − sign).",
      example: "Example: In −6x², the coefficient is −6. In x, the invisible coefficient is 1."
    },
    "variable": {
      term: "Variable",
      definition: "A letter or symbol (such as x, y, or n) that represents an unknown or changing numerical value.",
      example: "Example: In 4n + 3, the letter n is the variable."
    },
    "constant term": {
      term: "Constant Term",
      definition: "A term in a polynomial that contains only a number and no variable—its value never changes.",
      example: "Example: In 2x² − 5x + 8, the constant term is +8."
    },
    "degree": {
      term: "Degree of a Polynomial",
      definition: "The highest exponent on a variable among all terms in a single-variable polynomial.",
      example: "Example: 4x² + 3x − 1 has degree 2 because the highest exponent on x is 2."
    },
    "monomial": {
      term: "Monomial",
      definition: "A polynomial with exactly ONE term ('mono' means one).",
      example: "Example: 7x², −3y, and 12 are all monomials."
    },
    "binomial": {
      term: "Binomial",
      definition: "A polynomial with exactly TWO unlike terms ('bi' means two).",
      example: "Example: 2x + 5 and x² − 9 are binomials."
    },
    "trinomial": {
      term: "Trinomial",
      definition: "A polynomial with exactly THREE unlike terms ('tri' means three).",
      example: "Example: x² + 5x + 6 is a trinomial."
    },
    "like terms": {
      term: "Like Terms",
      definition: "Terms that have the exact same variable(s) raised to the exact same exponent(s). Only like terms can be combined by adding or subtracting.",
      example: "Example: 4x² and −7x² are like terms, whereas 4x² and 4x are unlike terms."
    },
    "zero pair": {
      term: "Zero Pair",
      definition: "A pair of algebra tiles with the same shape and size but opposite signs (+ and −) that cancel each other out to equal 0.",
      example: "Example: (+x) + (−x) = 0."
    },
    "area model": {
      term: "Area Model",
      definition: "A visual representation using geometric squares and rectangles whose areas correspond to algebraic terms like x², x, and 1.",
      example: "Example: An x-tile has length x and width 1, so its area is x × 1 = x."
    },
    "opposite polynomial": {
      term: "Opposite Polynomial",
      definition: "A polynomial formed by changing the sign (+ to −, or − to +) of every single term inside a bracket, represented by flipping every algebra tile to its opposite colour.",
      example: "Example: The opposite of (2x² − 3x + 1) is (−2x² + 3x − 1)."
    }
  }, window.LESSON_VOCABULARY || {});

  let popoverEl, titleEl, defEl, exampleEl, speakBtn;
  let activeTermData = null;

  function createPopover() {
    popoverEl = document.createElement("div");
    popoverEl.className = "vocab-popover no-read";
    popoverEl.setAttribute("role", "dialog");
    popoverEl.setAttribute("aria-label", "Vocabulary Definition");
    popoverEl.innerHTML = `
      <div class="vocab-popover-header">
        <span class="vocab-popover-title" id="vocab-pop-title"></span>
        <button type="button" class="vocab-close" id="vocab-pop-close" aria-label="Close definition">&times;</button>
      </div>
      <div class="vocab-def" id="vocab-pop-def"></div>
      <div class="vocab-example" id="vocab-pop-example"></div>
      <button type="button" class="btn btn-outline btn-sm" id="vocab-pop-speak">🔊 Pronounce Term</button>
    `;
    document.body.appendChild(popoverEl);

    titleEl = document.getElementById("vocab-pop-title");
    defEl = document.getElementById("vocab-pop-def");
    exampleEl = document.getElementById("vocab-pop-example");
    speakBtn = document.getElementById("vocab-pop-speak");

    document.getElementById("vocab-pop-close").addEventListener("click", closePopover);
    speakBtn.addEventListener("click", () => {
      if (activeTermData && window.LessonSpeech) {
        window.LessonSpeech.speakSnippet(activeTermData.term);
      }
    });

    document.addEventListener("click", (e) => {
      if (!popoverEl.classList.contains("open")) return;
      if (!popoverEl.contains(e.target) && !e.target.classList.contains("vocab-term")) {
        closePopover();
      }
    });
  }

  function openPopover(triggerEl, key) {
    const entry = window.LESSON_VOCABULARY[key.toLowerCase()];
    if (!entry) return;
    activeTermData = entry;

    titleEl.textContent = entry.term;
    defEl.textContent = entry.definition;
    if (entry.example) {
      exampleEl.textContent = entry.example;
      exampleEl.style.display = "block";
    } else {
      exampleEl.style.display = "none";
    }

    popoverEl.classList.add("open");

    const rect = triggerEl.getBoundingClientRect();
    const popWidth = 350;
    let left = Math.min(window.innerWidth - popWidth - 16, Math.max(16, rect.left));
    let top = rect.bottom + 8;
    if (top + 210 > window.innerHeight) {
      top = Math.max(16, rect.top - 220);
    }
    popoverEl.style.left = `${left}px`;
    popoverEl.style.top = `${top}px`;
  }

  function closePopover() {
    if (popoverEl) popoverEl.classList.remove("open");
  }

  function init() {
    createPopover();
    document.querySelectorAll(".vocab-term").forEach(el => {
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      const key = el.dataset.vocab || el.textContent.trim();
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        openPopover(el, key);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPopover(el, key);
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
