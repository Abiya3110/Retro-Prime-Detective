// Fast Modular Exponentiation
function modPow(base, exponent, modulus) {
  if (modulus === 1n) return 0n;
  let result = 1n;
  base = base % modulus;
  if (base < 0n) base += modulus;
  while (exponent > 0n) {
    if (exponent & 1n) result = (result * base) % modulus;
    base = (base * base) % modulus;
    exponent >>= 1n;
  }
  return result;
}

// Pure Fermat Test
function fermatTest(n, maxIterations = 8) {
  n = BigInt(n);

  if (n <= 1n) return { result: "COMPOSITE", time: 0, note: "", class: "composite" };
  if (n === 2n || n === 3n) return { result: "PRIME", time: 0, note: "SMALL PRIME", class: "prime" };

  const start = performance.now();

  function gcd(x, y) {
    x = x < 0n ? -x : x;
    y = y < 0n ? -y : y;
    while (y !== 0n) {
      let t = y;
      y = x % y;
      x = t;
    }
    return x;
  }

  let tested = 0;

  for (let i = 0; tested < maxIterations && i < maxIterations * 50; i++) {
    const range = n - 3n;
    if (range <= 0n) break;

    const offset = BigInt(Math.floor(Math.random() * Number(range + 1n)));
    const a = 2n + offset;

    if (gcd(a, n) !== 1n) continue;

    if (modPow(a, n - 1n, n) !== 1n) {
      return {
        result: "COMPOSITE",
        time: performance.now() - start,
        note: `FAIL ${a}`,
        class: "composite"
      };
    }
    tested++;
  }

  return {
    result: "PROBABLY PRIME",
    time: performance.now() - start,
    note: `${tested} OK`,
    class: "probable"
  };
}

// Wilson's Theorem Test
function wilsonTest(n) {
  n = BigInt(n);
  if (n <= 1n) return { result: "COMPOSITE", time: 0, note: "", class: "composite" };
  if (n <= 3n) return { result: "PRIME", time: 0, note: "SMALL", class: "prime" };

  const start = performance.now();
  let fact = 1n;
  for (let i = 2n; i < n; i++) {
    fact = (fact * i) % n;
    if (fact === 0n) break;
  }
  const time = performance.now() - start;
  const isPrime = fact === (n - 1n);
  return {
    result: isPrime ? "PRIME" : "COMPOSITE",
    time,
    note: n > 1000000n ? "VERY SLOW!" : "",
    class: isPrime ? "prime" : "composite"
  };
}

// Carmichael check (BigInt)
function primeFactorsBig(n) {
  n = BigInt(n);
  if (n < 2n) return [];
  const factors = new Set();
  while (n % 2n === 0n) { factors.add(2n); n /= 2n; }
  let i = 3n;
  while (i * i <= n) {
    while (n % i === 0n) { factors.add(i); n /= i; }
    i += 2n;
  }
  if (n > 1n) factors.add(n);
  return [...factors];
}

function isCarmichael(n) {
  n = BigInt(n);
  if (n < 2n) return false;
  const factors = primeFactorsBig(n);
  if (factors.length < 2) return false;

  let temp = n;
  for (const p of factors) {
    if (temp % (p * p) === 0n) return false;
    temp /= p;
  }

  for (const p of factors) {
    if ((n - 1n) % (p - 1n) !== 0n) return false;
  }
  return true;
}

// Random retro flavor texts
const flavorTexts = [
  "TARGET ACQUIRED... OR IS IT HIDING? 👾",
  "SYSTEM SCAN COMPLETE. REALITY CHECK FAILED?",
  "NUMBER CLASSIFIED: CARMICHAEL – HIGHLY SUSPECT!",
  "PRIME CONFIRMED. ACCESS GRANTED. ✅",
  "ANOMALY DETECTED. PROCEED WITH CAUTION...",
  "THIS ONE'S A SNEAKY ONE... NICE CATCH!",
  "WILSON SAYS NOPE. TRUST THE FACTORIAL."
];

// History management (last 5 scans)
function addToHistory(n, fermat, carmichael) {
  let history = JSON.parse(localStorage.getItem("primeHistory") || "[]");
  const entry = {
    number: n,
    summary: `${fermat.result}${carmichael ? " + Carmichael YES" : ""}`
  };
  history = history.filter(h => h.number !== n);
  history.unshift(entry);
  if (history.length > 5) history = history.slice(0, 5);
  localStorage.setItem("primeHistory", JSON.stringify(history));
  updateHistoryDisplay();
}

function updateHistoryDisplay() {
  const historyDiv = document.getElementById("history");
  if (!historyDiv) return;

  let history = JSON.parse(localStorage.getItem("primeHistory") || "[]");
  if (history.length === 0) {
    historyDiv.innerHTML = "";
    return;
  }

  let html = '<div class="history-section"><h3>RECENT SCANS</h3>';
  history.forEach(item => {
    html += `
      <button class="history-btn" onclick="setExample('${item.number}')">
        ${item.number} → ${item.summary}
      </button>
    `;
  });
  html += '</div>';
  historyDiv.innerHTML = html;
}

// Play retro beep sound
function playSound(type) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  osc.type = 'square';
  osc.frequency.value = type === 'success' ? 880 : 440;
  osc.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.1);
}

// Main investigation function
function runTests() {
  const input = document.getElementById("numberInput").value.trim();
  const results = document.getElementById("results");

  results.innerHTML = `
    <div class="section">
      SCANNING... 🔎<br>
      <div class="spinner"></div>
    </div>
  `;

  setTimeout(() => {
    if (!input || isNaN(input) || BigInt(input) < 0n) {
      results.innerHTML = `
        <div class="section">
          <span style="color: var(--error);">ERROR: POSITIVE INTEGER ONLY</span>
        </div>
      `;
      return;
    }

    const n = input;
    const fermat = fermatTest(n, 8);
    const wilson = wilsonTest(n);
    const carmichael = isCarmichael(n);

    const randomFlavor = flavorTexts[Math.floor(Math.random() * flavorTexts.length)];

    results.innerHTML = `
      <div class="section">
        <span class="label">SUBJECT:</span> ${n}
      </div>

      <div class="section">
        <span class="label">PURE FERM SCAN:</span> 
        <span class="${fermat.class}">${fermat.result}</span><br>
        <span class="note">${fermat.note} • ${fermat.time.toFixed(2)} MS</span>
      </div>

      <div class="section">
        <span class="label">WILSON PROOF:</span> 
        <span class="${wilson.class}">${wilson.result}</span><br>
        <span class="note">${wilson.note ? wilson.note + " • " : ""}${wilson.time.toFixed(2)} MS</span>
      </div>

      <div class="section">
        <span class="label">CARMICHAEL?</span> 
        <span class="${carmichael ? 'yes' : 'no'}">${carmichael ? "YES - PSEUDOPRIME!" : "NO"}</span>
      </div>

      <div class="flavor">
        ${randomFlavor}
      </div>
    `;

    // Play sound based on result
    if (fermat.result.includes("PRIME")) {
      playSound('success');
    } else {
      playSound('fail');
    }

    // Save to history
    addToHistory(n, fermat, carmichael);

  }, 400);
}

// Clear input and results
function clearResults() {
  document.getElementById("numberInput").value = "";
  document.getElementById("results").innerHTML = "";
}

// Load example number and auto-run
function setExample(num) {
  document.getElementById("numberInput").value = num;
  runTests();
}

// Theme toggle (light ↔ dark)
function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
}

// Page load: focus input, load theme, load history
window.addEventListener("load", () => {
  const input = document.getElementById("numberInput");
  input.focus();

  // Load saved theme
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
  }

  // Load & show history
  updateHistoryDisplay();

  // Enter key support
  input.addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      runTests();
    }
  });
});