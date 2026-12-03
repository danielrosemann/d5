/* Calculator / BMI / Bruch / Tokyo / Verbrauch / Wetter — vanilla, no framework. */
import { CALC_OPS, calc, bmi, bruchText, tokyo, verbrauch, parseWetter, WETTER_SAMPLE } from "../logic.js";
import { esc } from "../store.js";

export function ViewCalc(el) {
  el.innerHTML =
    `<div class="tool-form">` +
    `<select>${CALC_OPS.map((o) => `<option value="${o[0]}">${o[0]}. ${esc(o[1])}</option>`).join("")}</select>` +
    `<input type="number" placeholder="a" />` +
    `<input type="number" placeholder="b" />` +
    `<button>Run</button>` +
    `<pre class="result"></pre>` +
    `</div>`;
  const sel = el.querySelector("select");
  const [ina, inb] = el.querySelectorAll('input[type="number"]');
  const out = el.querySelector("pre.result");
  el.querySelector("button").addEventListener("click", () => {
    out.textContent = String(calc(sel.value, parseFloat(ina.value), parseFloat(inb.value)));
  });
}

export function ViewBmi(el) {
  el.innerHTML =
    `<div class="tool-form">` +
    `<input type="number" placeholder="weight kg" />` +
    `<input type="number" placeholder="height m" />` +
    `<button>Run</button>` +
    `<pre class="result"></pre>` +
    `</div>`;
  const [inw, inh] = el.querySelectorAll('input[type="number"]');
  const out = el.querySelector("pre.result");
  el.querySelector("button").addEventListener("click", () => {
    out.textContent = bmi(parseFloat(inw.value), parseFloat(inh.value));
  });
}

export function ViewBruch(el) {
  el.innerHTML =
    `<div class="tool-form">` +
    `<input type="number" placeholder="Zähler" />` +
    `<input type="number" placeholder="Nenner" />` +
    `<button>Run</button>` +
    `<pre class="result"></pre>` +
    `</div>`;
  const [inz, inn] = el.querySelectorAll('input[type="number"]');
  const out = el.querySelector("pre.result");
  el.querySelector("button").addEventListener("click", () => {
    out.textContent = bruchText(parseInt(inz.value, 10) || 0, parseInt(inn.value, 10) || 1);
  });
}

export function ViewTokyo(el) {
  el.innerHTML =
    `<div class="tool-form">` +
    `<input type="number" placeholder="km" />` +
    `<button>Run</button>` +
    `<pre class="result"></pre>` +
    `</div>`;
  const ink = el.querySelector('input[type="number"]');
  const out = el.querySelector("pre.result");
  el.querySelector("button").addEventListener("click", () => {
    out.textContent = tokyo(parseFloat(ink.value));
  });
}

export function ViewVerbrauch(el) {
  el.innerHTML =
    `<div class="tool-form">` +
    `<input type="number" placeholder="km vorher" />` +
    `<input type="number" placeholder="km jetzt" />` +
    `<input type="number" placeholder="Liter" />` +
    `<button>Run</button>` +
    `<pre class="result"></pre>` +
    `</div>`;
  const [inp, inn, inl] = el.querySelectorAll('input[type="number"]');
  const out = el.querySelector("pre.result");
  el.querySelector("button").addEventListener("click", () => {
    out.textContent = verbrauch(parseFloat(inp.value), parseFloat(inn.value), parseFloat(inl.value));
  });
}

export function ViewWetter(el) {
  el.innerHTML =
    `<div class="tool-form">` +
    `<textarea rows="6" cols="50">${esc(WETTER_SAMPLE)}</textarea>` +
    `<button>Parse + sort</button>` +
    `<pre class="result"></pre>` +
    `</div>`;
  const ta = el.querySelector("textarea");
  const out = el.querySelector("pre.result");
  el.querySelector("button").addEventListener("click", () => {
    const r = parseWetter(ta.value);
    out.textContent =
      r.records.map((x) => x.id + " | " + x.name + " | " + x.date + " | " + x.value).join("\n") +
      (r.errors.length ? "\n--- errors ---\n" + r.errors.join("\n") : "");
  });
}
