const screens = document.querySelectorAll(".screen");

function showScreen(id) {
  const target = document.getElementById(`screen-${id}`);
  if (!target) return;
  screens.forEach((s) => s.classList.remove("is-active"));
  target.classList.add("is-active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
window.showScreen = showScreen;

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-go]");
  if (btn) showScreen(btn.dataset.go);
});

// Subtle binary rain background
const canvas = document.getElementById("binary-rain");
if (canvas && canvas.getContext) {
  const ctx = canvas.getContext("2d");
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);
  const cols = Math.max(1, Math.floor(window.innerWidth / 22));
  const drops = Array(cols).fill(1);
  setInterval(() => {
    ctx.fillStyle = "rgba(7, 17, 13, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#22c55e";
    ctx.font = "13px JetBrains Mono, monospace";
    for (let i = 0; i < drops.length; i++) {
      ctx.fillText(Math.random() > 0.5 ? "1" : "0", i * 22, drops[i] * 22);
      if (drops[i] * 22 > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }, 65);
}

// Playful runaway NO button
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const qReaction = document.getElementById("q-reaction");
let dodges = 0;

function dodge() {
  dodges++;
  const x = (Math.random() - 0.5) * 190;
  const y = (Math.random() - 0.5) * 76;
  noBtn.style.transform = `translate(${x}px, ${y}px)`;
  yesBtn.style.transform = `scale(${Math.min(1.55, 1 + dodges * 0.12)})`;
  if (qReaction) {
    qReaction.innerHTML =
      dodges < 3
        ? "Segmentation fault on <code>NO</code> branch — try <code>YES</code>!"
        : "Compiler optimization eliminated <code>NO</code>!";
  }
}

if (noBtn) {
  noBtn.addEventListener("mouseenter", dodge);
  noBtn.addEventListener("click", dodge);
}
if (yesBtn) {
  yesBtn.addEventListener("click", () => showScreen("after-yes"));
}

// 10-Question Systems-Level ISO C Quiz
const questions = [
  {
    tag: "ISO C · Types",
    q: "1. On a standard 32/64-bit platform in ISO C (not C++), what does sizeof('A') evaluate to?",
    code: `printf("%zu\n", sizeof('A'));`,
    opts: [
      "1 (same as sizeof(char))",
      "2 (UTF-16 code unit)",
      "4 (character constants have type int in C)",
      "Implementation-defined, always equal to sizeof(void*)"
    ],
    ans: 2,
    explain: "In ISO C, integer character constants like 'A' have type int, so sizeof('A') equals sizeof(int) (typically 4 bytes). In C++, 'A' has type char."
  },
  {
    tag: "Undefined Behavior",
    q: "2. Which statement triggers Undefined Behavior under the C11/C17 sequence-point & side-effect rules?",
    opts: [
      "int x = 5; x += 1;",
      "int i = 1; i = i++ + ++i;",
      "int *p = NULL; free(p);",
      "char s[] = "hi"; s[0] = 'H';"
    ],
    ans: 1,
    explain: "Modifying the scalar object i more than once between sequence points without a defined ordering produces Undefined Behavior."
  },
  {
    tag: "Declarators",
    q: "3. What does the C declaration below define?",
    code: `int (*(*fp)(int))[5];`,
    opts: [
      "An array of 5 function pointers taking int",
      "A pointer to a function taking int and returning a pointer to an array of 5 ints",
      "A function returning a pointer to an array of 5 function pointers",
      "A pointer to an array of 5 pointers to int"
    ],
    ans: 1,
    explain: "Reading inside-out (clockwise/spiral rule): fp is a pointer to a function(int) returning a pointer to an array[5] of int."
  },
  {
    tag: "Memory & Lifetime",
    q: "4. What happens when a function returns the address of a local automatic (non-static) variable?",
    code: `int *bad(void) {
  int x = 42;
  return &x;
}`,
    opts: [
      "x is automatically promoted to heap memory",
      "x persists until main() returns",
      "The returned pointer is dangling once bad() returns (Undefined Behavior on dereference)",
      "The compiler guarantees it returns NULL"
    ],
    ans: 2,
    explain: "Automatic storage duration ends when execution leaves the block. Dereferencing the returned pointer is Undefined Behavior."
  },
  {
    tag: "Pointer Arithmetic",
    q: "5. Assuming 4-byte int and no padding issues, what does the following print?",
    code: `int a[4] = {10, 20, 30, 40};
int *p = (int *)(&a + 1);
printf("%d\n", *(p - 1));`,
    opts: ["10", "20", "30", "40"],
    ans: 3,
    explain: "&a has type int (*)[4], so &a + 1 points one past the entire 4-element array. Casting to int* and subtracting 1 yields the last element: 40."
  },
  {
    tag: "Strict Aliasing",
    q: "6. In ISO C, accessing an object of type float through an int* pointer (without memcpy or union semantics nuances) violates:",
    opts: [
      "The one-definition rule",
      "The strict aliasing / effective type rule (Undefined Behavior)",
      "Integer promotion rules",
      "Array decay rules"
    ],
    ans: 1,
    explain: "Under C's effective type / strict aliasing rules, reading a float object via an unrelated non-character pointer type invokes Undefined Behavior."
  },
  {
    tag: "Qualifiers",
    q: "7. What is the difference between `const int *p` and `int * const p`?",
    opts: [
      "No difference; both prevent changing *p and p",
      "const int *p cannot change *p (data is read-only); int * const p cannot change p (pointer is read-only)",
      "const int *p cannot change p; int * const p cannot change *p",
      "Only int * const p is valid in ANSI C"
    ],
    ans: 1,
    explain: "Read right-to-left: 'pointer to const int' (pointee immutable) vs. 'const pointer to int' (pointer address immutable)."
  },
  {
    tag: "Storage Classes",
    q: "8. When a variable is declared `static` at file scope (outside any function), what linkage does it have?",
    opts: [
      "External linkage across all translation units",
      "Internal linkage (visible only within that translation unit)",
      "No linkage (block scope only)",
      "Dynamic linkage resolved at runtime"
    ],
    ans: 1,
    explain: "File-scope static gives the identifier internal linkage, preventing symbol collisions with other .c files at link time."
  },
  {
    tag: "Macros & Precedence",
    q: "9. What does `SQUARE(2 + 3)` evaluate to with the unparenthesized macro below?",
    code: `#define SQUARE(x) x * x
printf("%d\n", SQUARE(2 + 3));`,
    opts: ["25", "11", "10", "13"],
    ans: 1,
    explain: "Macro expansion is purely textual: 2 + 3 * 2 + 3 = 2 + 6 + 3 = 11. Always parenthesize: #define SQUARE(x) ((x) * (x))."
  },
  {
    tag: "Algorithms",
    q: "10. What is the tight worst-case time complexity of binary search on a sorted array of n elements?",
    opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    ans: 1,
    explain: "Each comparison halves the remaining search interval, giving Θ(log n) worst-case time complexity and O(1) auxiliary space (iterative)."
  }
];

const qBox = document.getElementById("quiz-container");
const progressEl = document.getElementById("quiz-progress");
const scoreCard = document.getElementById("quiz-score-card");
const scoreValue = document.getElementById("quiz-score-value");
const scoreMsg = document.getElementById("quiz-score-msg");

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function updateProgress() {
  if (!progressEl) return;
  let answered = 0;
  questions.forEach((_, i) => {
    if (document.querySelector(`input[name="q${i}"]:checked`)) answered++;
  });
  progressEl.textContent = `${answered} / ${questions.length} answered`;
}

if (qBox) {
  questions.forEach((item, i) => {
    const div = document.createElement("div");
    div.className = "quiz-item";
    div.id = `quiz-item-${i}`;
    const codeHtml = item.code ? `<pre class="quiz-code">${escapeHtml(item.code)}</pre>` : "";
    const optsHtml = item.opts
      .map(
        (o, idx) =>
          `<label class="quiz-opt"><input type="radio" name="q${i}" value="${idx}" /><span>${escapeHtml(o)}</span></label>`
      )
      .join("");
    div.innerHTML =
      `<div class="quiz-meta"><span>Question ${i + 1} of ${questions.length}</span><span class="quiz-tag">${item.tag}</span></div>` +
      `<p class="quiz-q">${escapeHtml(item.q)}</p>` +
      codeHtml +
      optsHtml +
      `<div class="quiz-explain" id="explain-${i}" hidden></div>`;
    qBox.appendChild(div);
  });

  qBox.addEventListener("change", updateProgress);
}

const submitQuiz = document.getElementById("submit-quiz");
if (submitQuiz) {
  submitQuiz.addEventListener("click", () => {
    let score = 0;
    questions.forEach((item, i) => {
      const card = document.getElementById(`quiz-item-${i}`);
      const explain = document.getElementById(`explain-${i}`);
      const checked = document.querySelector(`input[name="q${i}"]:checked`);
      const isRight = checked && Number(checked.value) === item.ans;

      card.classList.remove("is-correct", "is-wrong");
      card.classList.add(isRight ? "is-correct" : "is-wrong");

      if (isRight) score++;
      explain.hidden = false;
      explain.textContent = `${isRight ? "Correct — " : "Correct answer: " + item.opts[item.ans] + ". "}${item.explain}`;
    });

    scoreCard.hidden = false;
    scoreValue.textContent = `${score} / ${questions.length}`;
    if (score === questions.length) {
      scoreMsg.textContent = "0 errors, 0 warnings! Truly professor-level mastery, Ma'am.";
    } else if (score >= 7) {
      scoreMsg.textContent = "Clean compile! Thank you for teaching us to debug both code and problems, Ma'am.";
    } else {
      scoreMsg.textContent = "Thank you for playing, Ma'am — your explanations always make tough C concepts click!";
    }
    scoreCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

const resetQuiz = document.getElementById("reset-quiz");
if (resetQuiz) {
  resetQuiz.addEventListener("click", () => {
    document.querySelectorAll('#quiz-container input[type="radio"]').forEach((r) => {
      r.checked = false;
    });
    questions.forEach((_, i) => {
      const card = document.getElementById(`quiz-item-${i}`);
      const explain = document.getElementById(`explain-${i}`);
      if (card) card.classList.remove("is-correct", "is-wrong");
      if (explain) explain.hidden = true;
    });
    if (scoreCard) scoreCard.hidden = true;
    updateProgress();
  });
}
