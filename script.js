const screens = document.querySelectorAll(".screen");
function showScreen(id) {
  screens.forEach((s) => s.classList.remove("is-active"));
  document.getElementById(`screen-${id}`).classList.add("is-active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => showScreen(btn.dataset.go));
});

// Binary rain
const canvas = document.getElementById("binary-rain");
const ctx = canvas.getContext("2d");
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
resize(); window.addEventListener("resize", resize);
const cols = Math.floor(window.innerWidth / 20);
const drops = Array(cols).fill(1);
setInterval(() => {
  ctx.fillStyle = "rgba(7, 17, 13, 0.08)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#22c55e";
  ctx.font = "14px JetBrains Mono";
  drops.forEach((y, i) => {
    ctx.fillText(Math.random() > 0.5 ? "1" : "0", i * 20, y * 20);
    if (y * 20 > canvas.height && Math.random() > 0.975) drops[i] = 0;
    drops[i]++;
  });
}, 60);

const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const qReaction = document.getElementById("q-reaction");
let dodges = 0;
function dodge() {
  dodges++;
  noBtn.style.transform = `translate(${(Math.random() - 0.5) * 200}px, ${(Math.random() - 0.5) * 80}px)`;
  yesBtn.style.transform = `scale(${Math.min(1.6, 1 + dodges * 0.12)})`;
  qReaction.textContent = dodges < 3 ? "Segmentation fault on NO branch — try YES!" : "Compiler optimization removed NO!";
}
noBtn.addEventListener("mouseenter", dodge);
noBtn.addEventListener("click", dodge);
yesBtn.addEventListener("click", () => showScreen("after-yes"));

const questions = [
  {
    q: "1. What is the result of evaluating `printf("%d", sizeof('A'));` on a standard 32/64-bit C compiler (ISO C)?",
    opts: ["1 (size of char)", "2", "4 (character constants have type int in C)", "Undefined behavior"],
    ans: 2
  },
  {
    q: "2. Which C statement exhibits Undefined Behavior according to the C standard?",
    opts: ["int x = 5; x += 1;", "int i = 1; i = i++ + ++i;", "int *p = NULL; free(p);", "char s[] = "hi";"],
    ans: 1
  },
  {
    q: "3. In C, what does the declaration `int (*fp)(int, char *);` represent?",
    opts: ["A function returning a pointer to int", "A pointer to a function taking (int, char *) and returning int", "An array of function pointers", "A pointer to an integer array"],
    ans: 1
  },
  {
    q: "4. What happens if a function returns the address of a local non-static variable declared inside it?",
    opts: ["The memory persists on the heap", "The compiler automatically converts it to static", "It returns a dangling pointer leading to Undefined Behavior", "It always returns NULL"],
    ans: 2
  },
  {
    q: "5. What is the worst-case time complexity of binary search on a sorted array of n elements?",
    opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    ans: 1
  }
];

const qBox = document.getElementById("quiz-container");
questions.forEach((item, i) => {
  const div = document.createElement("div");
  div.className = "quiz-item";
  div.innerHTML = `<p class="quiz-q">${item.q}</p>` + item.opts.map((o, idx) =>
    `<label class="quiz-opt"><input type="radio" name="q${i}" value="${idx}" /> ${o}</label>`
  ).join("");
  qBox.appendChild(div);
});

document.getElementById("submit-quiz").addEventListener("click", () => {
  let score = 0;
  questions.forEach((item, i) => {
    const checked = document.querySelector(`input[name="q${i}"]:checked`);
    if (checked && Number(checked.value) === item.ans) score++;
  });
  document.getElementById("quiz-score").textContent =
    `Output: Score ${score}/${questions.length} — ${score === 5 ? "0 errors, 0 warnings! Legend, Ma'am!" : "Thank you for teaching us to debug life, Ma'am!"}`;
});
