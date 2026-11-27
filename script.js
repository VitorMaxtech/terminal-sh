"use strict";

/* ===============================================================
 * TERMINAL.sh — quiz em forma de terminal + uma aba que brinca consigo.
 * Personalização: ?para=Nome (usado só como texto, nunca como HTML).
 * ============================================================= */
const params = new URLSearchParams(location.search);
const NAME = (params.get("para") || "").trim().slice(0, 24) || "Colega";
const USER = NAME.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "") || "colega";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? Math.min(ms, 40) : ms));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const pad2 = (n) => String(n).padStart(2, "0");
const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
const fmt = (t) => t.replaceAll("{NAME}", () => NAME).replaceAll("{USER}", () => USER);
const isSmall = () => window.innerWidth < 640;

/* ===============================================================
 * Som chiptune sintetizado (Web Audio, sem arquivos)
 * ============================================================= */
const sfx = (() => {
  let ctx = null;
  let on = true;
  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };
  function tone(freq, dur = 0.05, type = "square", vol = 0.04, when = 0) {
    if (!on) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  return {
    key: () => tone(rand(900, 1400), 0.012, "square", 0.012),
    enter: () => tone(660, 0.05, "square", 0.03),
    err: () => { tone(150, 0.16, "sawtooth", 0.045); tone(110, 0.2, "sawtooth", 0.035, 0.08); },
    ok: () => [523, 659, 784].forEach((f, i) => tone(f, 0.08, "square", 0.03, i * 0.07)),
    fanfare: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.15, "square", 0.035, i * 0.12)),
    toggle() { on = !on; return on; },
    get on() { return on; },
  };
})();

/* ===============================================================
 * A aba que brinca consigo: título e favicon vivos
 * ============================================================= */
const tab = (() => {
  let link = document.querySelector("link[rel='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.append(link);
  }
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const c = cv.getContext("2d");
  let base = "TERMINAL.sh";
  let flashTimer = 0;
  let marquee = 0;
  function icon(text, ring = null, color = "#33ff88") {
    c.clearRect(0, 0, 64, 64);
    c.fillStyle = "#050b07";
    c.beginPath();
    if (c.roundRect) c.roundRect(2, 2, 60, 60, 14);
    else c.rect(2, 2, 60, 60);
    c.fill();
    if (ring != null) {
      c.strokeStyle = "#124d2c";
      c.lineWidth = 6;
      c.beginPath();
      c.arc(32, 32, 25, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = color;
      c.beginPath();
      c.arc(32, 32, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring);
      c.stroke();
    }
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const emoji = /\p{Extended_Pictographic}/u.test(text);
    c.font = emoji ? "36px serif" : `bold ${text.length > 2 ? 20 : 28}px monospace`;
    c.fillText(text, 32, 35);
    link.href = cv.toDataURL("image/png");
  }
  const title = (t) => { document.title = t; };
  return {
    icon,
    setBase(t) { base = t; clearInterval(marquee); title(t); },
    flash(t, ms = 2800) { title(t); clearTimeout(flashTimer); flashTimer = setTimeout(() => title(base), ms); },
    progress(done, total) { icon(done >= total ? "✔" : String(done + 1), done / total); },
    // Letreiro rolando no título da aba
    marquee(text, ms = 9000) {
      clearInterval(marquee);
      let s = `${text}   `;
      const end = performance.now() + ms;
      marquee = setInterval(() => {
        s = s.slice(1) + s[0];
        title(s);
        if (performance.now() > end) { clearInterval(marquee); title(base); }
      }, 160);
    },
    get base() { return base; },
  };
})();

/* ===============================================================
 * Dados: projetos da série, fatos reais, missões
 * ============================================================= */
const SERIES = [
  { id: "quer-sair-comigo", name: "Quer sair comigo?", hash: "20391b2", url: "https://vitormaxtech.github.io/quer-sair-comigo/", desc: "O botão Não que foge, encolhe e se multiplica." },
  { id: "missao-marte", name: "Missão Ares-10", hash: "10c7447", url: "https://vitormaxtech.github.io/missao-marte/", desc: "Recrutamento espacial num HUD de nave, com pouso em Marte." },
  { id: "gambiarra-os", name: "GambiarraOS 98", hash: "121c657", url: "https://vitormaxtech.github.io/gambiarra-os/", desc: "Um sistema dos anos 90, com o Disquetinho e muitos memes." },
  { id: "simulacao-99", name: "Simulação 99", hash: "9c64d08", url: "https://vitormaxtech.github.io/simulacao-99/", desc: "Chuva de código onde o texto nasce das gotas." },
];

const FACTS = [
  "O primeiro 'bug' registrado foi uma mariposa num relé do Harvard Mark II, em 1947.",
  "Ada Lovelace publicou, em 1843, o que é considerado o primeiro algoritmo feito para uma máquina.",
  "O JavaScript foi criado por Brendan Eich em cerca de 10 dias, em 1995.",
  "O nome Python vem do grupo de comédia Monty Python, não da cobra.",
  "O Git foi criado por Linus Torvalds em 2005 para versionar o kernel do Linux.",
  "Unix conta o tempo em segundos desde 01/01/1970, a 'época Unix'.",
  "Em 19/01/2038 o tempo Unix em 32 bits com sinal estoura: é o 'bug do ano 2038'.",
  "O status HTTP 418 'I'm a teapot' nasceu de uma piada de 1º de abril, na RFC 2324 (1998).",
  "Lei de Brooks: adicionar gente a um projeto atrasado deixa o projeto mais atrasado.",
  "O primeiro shell do Unix foi escrito por Ken Thompson; o Bash veio em 1989, por Brian Fox.",
  "O 'pato de borracha' ficou famoso com o livro The Pragmatic Programmer, de 1999.",
  "O formato de endereço de e-mail é definido pela RFC 5322, e validá-lo 100% com regex é quase impossível.",
];

const MUG = [
  "     ( (",
  "      ) )",
  "   .______.",
  "   |      |]",
  "   \\      /",
  "    `----'",
];

/* Tipos de missão:
 *  multi  — múltipla escolha: digite o comando (ou o número)
 *  negate — sim/nao, e o "nao" é recusado de um jeito diferente (no) */
const MISSIONS = [
  {
    type: "multi", title: "Primeiro comando do dia", text: "Bom dia, {NAME}. Qual é o seu primeiro comando do dia?",
    options: [
      { cmd: "cafe --forte", pts: 25, run: async () => { await progressBar("Passando café"); pre(MUG.join("\n")); }, react: "Sistema operacional humano inicializado. ☕" },
      { cmd: "git pull", pts: 15, run: async () => { line("Already up to date."); }, react: "Já o seu ânimo, não. Sexta ainda está longe." },
      { cmd: "ls", pts: 10, run: async () => { line("missoes/  projetos/  LEIA-ME.txt  certificado.txt"); }, react: "Olhar a pasta sem objetivo: o verdadeiro primeiro commit do dia." },
    ],
  },
  { type: "negate", no: "autocorrect", title: "Termos de uso", text: "Você aceita os termos de uso do terminal? (sim/nao)", yes: "Termos aceitos. Cláusula 1: o(a) usuário(a) deve um café ao autor. ☕" },
  {
    type: "multi", title: "O build quebrou", text: "O build quebrou às 18h. Qual comando você roda?",
    options: [
      { cmd: "git blame", pts: 15, run: blameRun, react: "Ah. Foi você. 😬" },
      { cmd: "git stash", pts: 20, run: async () => { line("Saved working directory and index state WIP on main: escondi o problema"); }, react: "Problema guardado com carinho para o você do futuro." },
      {
        cmd: "rm -rf node_modules && npm install", pts: 25,
        run: async () => {
          await progressBar("Baixando a internet", 1400);
          line("added 1.337 packages from 842 contributors in 47s");
          line("152 packages are looking for funding", "dim");
          line("found 0 vulnerabilities (mentira)", "warn");
        },
        react: "Funcionou. Ninguém sabe por quê. Engenharia de software. 🧙",
      },
    ],
  },
  { type: "negate", no: "notfound", title: "Code review", text: "Você revisaria hoje o PR de 4.000 linhas do estagiário? (sim/nao)", yes: "Aprovado com 'LGTM' depois de 3 segundos de leitura. Como manda a tradição. 👍" },
  {
    type: "multi", title: "Teste de sobrevivência", text: "Você abriu o Vim sem querer. Como sai?",
    options: [
      { cmd: ":q!", pts: 25, run: async () => {}, react: "Saiu sem salvar. Lenda viva. 🏆" },
      { cmd: ":wq", pts: 25, run: async () => {}, react: "Salvou E saiu. Profissional de verdade. 🏆" },
      { cmd: "desligar o computador", pts: 10, run: async () => { await progressBar("Reiniciando", 900); }, react: "Religou… e o Vim continua aberto. Ele sempre continua." },
      { cmd: "ainda estou aqui", pts: 20, run: () => vim("vida.txt"), react: "Você escapou! De 2019 a 2026: o maior cativeiro da história. 🎉" },
    ],
  },
  { type: "negate", no: "sudo", title: "Sexta-feira, 17h58", text: "Topa fazer aquele deploy 'rapidinho' agora? (sim/nao)", yes: "Deploy realizado às 17h59 de sexta. Está tudo bem. 🔥 (Não está.)" },
  {
    type: "multi", title: "Estruturas de dados", text: "Qual é a complexidade média de buscar uma chave numa hash map?",
    options: [
      { cmd: "O(1)", pts: 25, run: async () => {}, react: "Correto! Em média é O(1). No pior caso, com muitas colisões, pode virar O(n)." },
      { cmd: "O(n)", pts: 10, run: async () => {}, react: "Isso é buscar numa lista. Ou o pior caso de uma hash map lotada de colisões." },
      { cmd: "O(log n)", pts: 15, run: async () => {}, react: "Isso é busca binária ou árvore balanceada. Quase!" },
      { cmd: "O(sim)", pts: 15, run: async () => {}, react: "Complexidade O(sim): a mais otimista do mercado. 😎" },
    ],
  },
  { type: "negate", no: "kill", title: "Dependências", text: "O café é uma dependência de produção? (sim/nao)", yes: "Registrado no package.json: \"cafe\": \"^∞\". ☕" },
  {
    type: "multi", title: "Nomenclatura", text: "Qual é o melhor nome de variável?",
    options: [
      { cmd: "x", pts: 10, run: async () => {}, react: "Clássico. Daqui a 3 meses nem o x vai saber o que é x." },
      { cmd: "dados2_final_v3", pts: 15, run: async () => {}, react: "Tem cheiro de trabalho_final_AGORA_VAI.doc. Respeito o histórico." },
      { cmd: "isNotNotEnabled", pts: 10, run: async () => {}, react: "Dupla negação detectada. Seu revisor pediu demissão." },
      { cmd: "totalDeItensNoCarrinho", pts: 25, run: async () => {}, react: "Um nome que se explica sozinho. Seu eu do futuro agradece." },
    ],
  },
  { type: "negate", no: "tests", title: "Otimismo", text: "Você acredita que o código vai funcionar de primeira? (sim/nao)", yes: "Otimismo detectado. Os testes passaram só de ver você confiante. ✅" },
  {
    type: "multi", title: "Expressões regulares", text: "Como você valida um endereço de e-mail?",
    options: [
      { cmd: "/.+@.+/", pts: 20, run: async () => {}, react: "Pragmático(a): aceita quase tudo que tem @, que é mais ou menos o que importa." },
      { cmd: "uma regex de 6.000 caracteres", pts: 15, run: async () => {}, react: "A RFC 5322 agradece. Quem for dar manutenção, não." },
      { cmd: "mandar um e-mail de confirmação", pts: 25, run: async () => {}, react: "A única validação de e-mail que funciona de verdade: ver se chega. 📬" },
    ],
  },
  { type: "negate", no: "alias", title: "Última missão", text: "Aceita o cargo oficial de root do time? (sim/nao)", yes: "Permissões de root concedidas. Use com sabedoria (e com café)." },
];

const MAX = MISSIONS.reduce((s, m) => s + (m.type === "multi" ? Math.max(...m.options.map((o) => o.pts)) : 20), 0);
const RANKS = [[0.92, "root do time"], [0.75, "sysadmin sagaz"], [0.55, "power user"], [0.35, "usuário(a) de bash"], [0, "estagiário(a) de shell"]];
const YES = ["sim", "s", "yes", "y", "claro", "bora", "ok"];
const NO = ["nao", "n", "no", "nope", "jamais", "nunca"];

const state = {
  idx: 0, score: 0, nos: 0, egg: false, done: false, busy: 0, mode: "shell",
  history: [], hIdx: 0, cwd: [], pending: null, pendingChips: null, waiter: null, testRuns: 0, autoNoticed: false, bootDone: false,
};

/* ===============================================================
 * Saída do terminal
 * ============================================================= */
const out = $("out");
const input = $("cmd");
const termEl = $("term");

const scroll = () => { termEl.scrollTop = termEl.scrollHeight; };
function line(text = "", cls = "ok") {
  const d = document.createElement("div");
  d.className = cls;
  d.textContent = text;
  out.append(d);
  scroll();
  return d;
}
function pre(text, cls = "ok") { return line(text, `${cls} pre`); }
function linkLine(prefix, label, url) {
  const d = line(prefix);
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = label;
  d.append(a);
  return d;
}
async function type(text, cls = "ok", speed = 14) {
  const d = line("", cls);
  if (reduceMotion) { d.textContent = text; return d; }
  let i = 0;
  for (const ch of Array.from(text)) {
    d.textContent += ch;
    if (i++ % 3 === 0 && ch !== " ") sfx.key();
    await sleep(speed);
    scroll();
  }
  return d;
}
async function progressBar(label, ms = 1100) {
  const d = line("");
  const n = 20;
  for (let i = 0; i <= n; i++) {
    d.textContent = `${label} [${"#".repeat(i)}${".".repeat(n - i)}] ${Math.round((i / n) * 100)}%`;
    await sleep(ms / n);
  }
}
function promptText() {
  const path = state.cwd.length ? `~/${state.cwd.join("/")}` : "~";
  return `${USER}@sagaz:${path}$`;
}
function updatePrompt() {
  const p = state.mode === "vim" ? "VIM:" : state.mode === "password" ? "senha:" : promptText();
  $("prompt").textContent = p;
  $("barTitle").textContent = `${USER}@sagaz: ${state.cwd.length ? `~/${state.cwd.join("/")}` : "~"}`;
}
function echo(text) {
  const d = document.createElement("div");
  d.className = "echo";
  const p = document.createElement("span");
  p.className = "p";
  p.textContent = `${$("prompt").textContent} `;
  d.append(p, state.mode === "password" ? "•".repeat(text.length) : text);
  out.append(d);
  scroll();
}
// Digita um comando "sozinho" no prompt e o executa visualmente
async function autoType(cmd) {
  input.value = "";
  for (const ch of Array.from(cmd)) {
    input.value += ch;
    sfx.key();
    await sleep(70);
  }
  await sleep(250);
  echo(cmd);
  input.value = "";
  sfx.enter();
}

/* ---------- Trava enquanto algo roda (reentrante) ---------- */
async function run(fn) {
  state.busy++;
  input.disabled = state.mode === "shell";
  try {
    return await fn();
  } finally {
    state.busy--;
    if (!state.busy) {
      input.disabled = false;
      if (!isSmall()) input.focus({ preventScroll: true });
      renderChips();
    }
  }
}
// Espera uma linha digitada num modo especial (vim, senha)
function waitInput(mode) {
  return new Promise((resolve) => {
    state.mode = mode;
    state.waiter = resolve;
    input.disabled = false;
    updatePrompt();
    renderChips();
    input.focus({ preventScroll: true });
  });
}

/* ===============================================================
 * Sistema de arquivos de mentirinha
 * ============================================================= */
function missionText(i) {
  const m = MISSIONS[i];
  const rows = [`┌─ MISSÃO ${pad2(i + 1)}/${MISSIONS.length} · ${m.title}`, `│ ${fmt(m.text)}`, "│"];
  if (m.type === "multi") m.options.forEach((o, k) => rows.push(`│   ${k + 1}) ${o.cmd}`));
  else rows.push("│   sim  /  nao");
  rows.push("└─ digite o comando (ou o número da opção)");
  return rows.join("\n");
}
function certText() {
  const pct = Math.min(1, state.score / MAX);
  const rank = RANKS.find(([min]) => pct >= min)[1];
  const W = 40;
  const row = (t = "") => `║  ${Array.from(t).slice(0, W - 4).join("").padEnd(W - 4)}  ║`;
  return [
    `╔${"═".repeat(W)}╗`,
    row("CERTIFICADO · TERMINAL.sh"),
    row("de sagacidade comprovada"),
    row(),
    row(NAME),
    row(`concluiu as ${MISSIONS.length} missões com`),
    row(`${state.score}/${MAX} pontos de sagacidade`),
    row(),
    row(`cargo: ${rank}`),
    row(`'nãos' recusados: ${state.nos}`),
    row(`segredo: ${state.egg ? "make cafe ✔" : "não encontrado"}`),
    `╚${"═".repeat(W)}╝`,
  ].join("\n");
}
const README = [
  "TERMINAL.sh · o shell mais sagaz da série",
  "",
  "São 12 missões. Responda digitando comandos ou o número da opção.",
  "No celular, toque nos comandos sugeridos lá embaixo.",
  "",
  "Comandos úteis: help, ls, cd, cat, missao, fortune, sysinfo.",
  "A série inteira mora em ~/projetos.",
  "Nem todo arquivo aparece no ls.",
].join("\n");

const FS = {
  t: "d",
  c: {
    missoes: { t: "d", c: Object.fromEntries(MISSIONS.map((m, i) => [`missao_${pad2(i + 1)}.txt`, { t: "f", read: () => (i <= state.idx || state.done ? missionText(i) : "🔒 Arquivo bloqueado. Conclua as missões anteriores.") }])) },
    projetos: {
      t: "d",
      c: Object.fromEntries(SERIES.map((p) => [p.id, { t: "d", c: {
        "README.md": { t: "f", read: () => `# ${p.name}\n${p.desc}\n\nAbra com: open ${p.id}` },
        "url.txt": { t: "f", read: () => p.url },
      } }])),
    },
    "LEIA-ME.txt": { t: "f", read: () => README },
    "certificado.txt": { t: "f", read: () => (state.done ? certText() : "Arquivo ainda não gerado. Conclua as 12 missões.") },
    ".bashrc": { t: "f", hidden: true, read: () => "# ~/.bashrc\nexport EDITOR=vim      # boa sorte\nalias ll='ls -la'\nalias nao='sim'        # <- quem colocou isso aqui?\nalias sexta='echo \"não faça deploy\"'" },
    ".segredo": { t: "d", hidden: true, c: { "leia_se_for_sagaz.txt": { t: "f", read: () => "Parabéns por usar ls -a. 👀\nO café é a resposta para quase tudo.\nRode: make cafe" } } },
  },
};

function resolve(path) {
  let parts = [...state.cwd];
  let p = path || "";
  if (p === "~" || p.startsWith("~/") || p.startsWith("/")) {
    parts = [];
    p = p.replace(/^~\/?/, "").replace(/^\/(home\/[^/]+\/?)?/, "");
  }
  for (const seg of p.split("/").filter(Boolean)) {
    if (seg === ".") continue;
    if (seg === "..") { parts.pop(); continue; }
    parts.push(seg);
  }
  let node = FS;
  for (const seg of parts) {
    if (node.t !== "d" || !node.c[seg]) return null;
    node = node.c[seg];
  }
  return { node, parts };
}

/* ===============================================================
 * Missões
 * ============================================================= */
const current = () => (state.done ? null : MISSIONS[state.idx]);

function printMission() {
  const i = state.idx;
  pre(missionText(i), "hl");
  tab.setBase(`TERMINAL.sh · missão ${i + 1}/${MISSIONS.length}`);
  tab.progress(i, MISSIONS.length);
  renderChips();
}

async function advance() {
  state.idx++;
  line("");
  if (state.idx < MISSIONS.length) printMission();
  else await finale();
}

async function answerYes(m) {
  state.pending = null;
  state.pendingChips = null;
  state.score += 20;
  sfx.ok();
  await type(fmt(m.yes), "hl");
  await advance();
}

async function tryMission(m, text) {
  const n = norm(text);
  if (m.type === "multi") {
    const num = /^\d$/.test(n) ? Number(n) - 1 : -1;
    const o = m.options[num] || m.options.find((op) => norm(op.cmd) === n);
    if (!o) return false;
    await run(async () => {
      state.score += o.pts;
      await o.run();
      sfx.ok();
      await type(fmt(o.react), "hl");
      await advance();
    });
    return true;
  }
  if (YES.includes(n)) { await run(() => answerYes(m)); return true; }
  if (NO.includes(n)) {
    await run(async () => {
      state.nos++;
      await NO_MODES[m.no](m, text);
    });
    return true;
  }
  return false;
}

/* ---------- Os jeitos de recusar o "nao" ---------- */
const NO_MODES = {
  // 2. O autocorretor troca "não" por "sim" enquanto você digita (e no Enter)
  async autocorrect(m) {
    line("autocorreção do terminal: 'não' → 'sim' ✔", "warn");
    await answerYes(m);
  },

  // 4. Comando não encontrado, e a aba sugere a resposta
  async notfound(m, text) {
    sfx.err();
    line(`bash: ${text}: command not found`, "err");
    line("Você quis dizer: sim? [S/s]", "warn");
    tab.flash("Você quis dizer: sim? 🤔", 6000);
    tab.icon("?");
    const ask = async (t) => {
      if (YES.includes(norm(t))) { await run(() => answerYes(m)); return true; }
      // Outros comandos funcionam normalmente; só o "não" continua sem existir
      if (!NO.includes(norm(t))) { state.pending = ask; return false; }
      sfx.err();
      line(`bash: ${t}: também não encontrado. Comandos que começam com 'n': nenhum. 🙃`, "err");
      line("Você quis dizer: sim? [S/s]", "warn");
      state.pending = ask;
      return true;
    };
    state.pending = ask;
    state.pendingChips = ["sim", "s", "nao"];
  },

  // 6. Permissão negada; com sudo, pede senha e manda relatório para o RH
  async sudo(m, text) {
    sfx.err();
    line(`bash: ${text}: Permission denied`, "err");
    line("(dica: talvez com sudo?)", "dim");
    state.pendingChips = ["sudo nao", "sim"];
    state.pending = async (t) => {
      const n = norm(t);
      if (YES.includes(n)) { await run(() => answerYes(m)); return true; }
      if (!n.startsWith("sudo")) return false;
      state.pendingChips = null;
      await run(async () => {
        line(`[sudo] senha para ${USER}:`);
        await waitInput("password");
        state.mode = "shell";
        updatePrompt();
        await sleep(500);
        sfx.err();
        line(`${USER} não está no arquivo sudoers. Este incidente será reportado.`, "err");
        await sleep(700);
        line("Relatório enviado para: RH, sua mãe e o Agente Sharp. 📨", "warn");
        tab.flash("📨 Incidente reportado ao RH", 4000);
        await sleep(700);
        line("Única resposta com permissão de deploy: sim.", "dim");
        await sleep(500);
        await autoType("sim");
        await answerYes(m);
      });
      return true;
    };
  },

  // 8. O processo "nao" é encerrado com kill -9
  async kill(m) {
    const pid = Math.floor(rand(2000, 9999));
    line(`[1] ${pid} nao &`, "dim");
    await sleep(700);
    await autoType(`kill -9 ${pid}`);
    sfx.err();
    line(`[1]+  Killed                  nao`, "err");
    tab.flash("💀 processo 'nao' encerrado");
    await sleep(600);
    await autoType("sim");
    await answerYes(m);
  },

  // 10. A aba "trava", e os testes provam que funcionou de primeira
  async tests(m) {
    state.testRuns++;
    if (state.testRuns === 1) await freezeDialog();
    await autoType("npm test");
    await progressBar("Rodando testes", 800);
    line(` PASS  src/${USER}.test.js`, "ok");
    for (let i = 1; i <= state.testRuns; i++) line(`   ✓ o código funciona de primeira #${i} (${Math.floor(rand(2, 9))} ms)`, "ok");
    line(`Tests: ${state.testRuns} passed, ${state.testRuns} total`, "hl");
    if (state.testRuns < 3) {
      line("Funcionou de primeira. Responda de novo, com otimismo.", "warn");
      return;
    }
    line(`${state.testRuns} de ${state.testRuns} testes passaram. Otimismo instalado à força.`, "warn");
    await answerYes(m);
  },

  // 12. O alias no .bashrc: "nao" sempre foi "sim"
  async alias(m) {
    line("Executando 'nao'…", "dim");
    await sleep(800);
    line("sim", "hl");
    await sleep(600);
    line("Detectado no seu ~/.bashrc:", "warn");
    pre("alias nao='sim'        # <- quem colocou isso aqui?", "hl");
    await sleep(700);
    line("(Fui eu. 😇)", "dim");
    tab.flash("alias nao='sim' 😇", 5000);
    await sleep(600);
    await answerYes(m);
  },
};

// Senha do sudo: o campo continua sendo texto (sem type="password", que faz o
// Firefox oferecer salvar/preencher login); cada letra vira um "•" na hora.
input.addEventListener("input", () => {
  if (state.mode === "password") input.value = "•".repeat(Array.from(input.value).length);
});

// Autocorreção ao vivo da missão 2: "n", "na", "nao", "não" viram "s", "si", "sim"
input.addEventListener("input", () => {
  const m = current();
  if (!m || m.no !== "autocorrect" || state.busy || state.mode !== "shell") return;
  // Cada letra é aceita se já foi corrigida ("sim") ou se é a próxima de "nao"/"no"
  const v = norm(input.value);
  const fits = (word) => v.length <= word.length && Array.from(v).every((ch, i) => ch === "sim"[i] || ch === word[i]);
  if (!v || v === "sim".slice(0, v.length) || !(fits("nao") || fits("no"))) return;
  const fixed = "sim".slice(0, v.length);
  input.value = fixed;
  sfx.key();
  if (!state.autoNoticed) {
    state.autoNoticed = true;
    state.nos++;
    tab.flash("✍️ autocorreção ativada");
  }
});

/* ---------- Memes especiais ---------- */
async function blameRun() {
  const lines = ["const tudo = quebrado;", "if (sexta) deploy();", "// TODO: arrumar depois", "return undefined;", "catch (e) { /* vai que dá */ }"];
  for (const [i, l] of lines.entries()) {
    line(`${Math.random().toString(16).slice(2, 10)} (${NAME} há ${i + 2} min) ${l}`, "dim");
    await sleep(160);
  }
}

// O Vim: só sai com :q!, :q, :wq ou :x
async function vim(file) {
  pre(`~\n~\n~\n~\n"${file}" 2019L, 31337B\n-- INSERT --`, "dim");
  line("Dica: você sabe como sair. Ou não.", "dim");
  for (;;) {
    const t = (await waitInput("vim")).trim();
    if (/^:(q!?|wq!?|x)$/.test(t)) break;
    sfx.err();
    if (t.startsWith(":")) line(`E492: Não é um comando do editor: ${t.slice(1)}`, "err");
    else line("-- INSERT -- (você digitou no arquivo. Continua preso(a).)", "warn");
  }
  state.mode = "shell";
  updatePrompt();
  line("[vim] sessão encerrada.", "dim");
}

// A aba "trava": diálogo falso de página sem resposta
function freezeDialog() {
  return new Promise((resolve) => {
    tab.setBase("(Não respondendo) TERMINAL.sh");
    tab.icon("⏳");
    document.body.classList.add("is-frozen");
    const box = document.createElement("div");
    box.className = "freeze";
    box.setAttribute("role", "alertdialog");
    box.setAttribute("aria-label", "A página não está respondendo");
    const card = document.createElement("div");
    card.className = "freeze__card";
    const h = document.createElement("p");
    h.className = "freeze__title";
    h.textContent = "Esta página não está respondendo";
    const p = document.createElement("p");
    p.textContent = "Você pode esperar ou… esperar.";
    const row = document.createElement("div");
    row.className = "freeze__btns";
    const done = () => {
      box.remove();
      document.body.classList.remove("is-frozen");
      tab.setBase(`TERMINAL.sh · missão ${state.idx + 1}/${MISSIONS.length}`);
      tab.progress(state.idx, MISSIONS.length);
      resolve();
    };
    for (const label of ["Esperar", "Esperar"]) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", done);
      row.append(b);
    }
    card.append(h, p, row);
    box.append(card);
    document.body.append(box);
    row.firstChild.focus();
  });
}

/* ===============================================================
 * Comandos do shell
 * ============================================================= */
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

const MAN = {
  ls: "ls [-a] [dir] — lista arquivos. Com -a, mostra também os que não querem ser vistos.",
  cd: "cd [dir] — muda de pasta. 'cd ..' volta, 'cd ~' vai para casa.",
  cat: "cat arquivo — mostra o conteúdo. Não envolve gatos (infelizmente).",
  sudo: "sudo comando — executa como superusuário. Se você estiver no arquivo sudoers. Spoiler: não está.",
  vim: "vim — editor modal. Entrar é fácil.",
  git: "git status | log | push | pull | blame | commit — controle de versão e de culpa.",
  make: "make alvo — compila coisas. Alguns alvos são mais gostosos que outros.",
  open: "open projeto — abre um quiz da série numa aba nova.",
  devtools: "devtools — abre o painel do desenvolvedor (de mentirinha). O Console sabe coisas.",
};

const COMMANDS = {
  help() {
    pre([
      "Missão:   missao (mostra de novo)  ·  responda com o comando ou o número",
      "Arquivos: ls [-a]  cd  cat  pwd  clear",
      "Sistema:  whoami  date  history  echo  man  sysinfo  fortune",
      "Dev:      git  vim  sudo  make  ping  rm",
      "Série:    ls ~/projetos  ·  open <projeto>",
      "Diversão: bolachasay  cookies  sl  matrix  devtools  tema  som  reboot",
    ].join("\n"));
  },
  missao() { if (state.done) line("Todas as missões concluídas. 🏅 Veja: cat certificado.txt", "ok"); else printMission(); },
  pwd() { line(`/home/${USER}${state.cwd.length ? `/${state.cwd.join("/")}` : ""}`); },
  clear() { out.replaceChildren(); },
  whoami() { line(`${USER}  (nome de exibição: ${NAME})`); },
  date() {
    const d = new Date();
    line(d.toLocaleString("pt-BR", { dateStyle: "full", timeStyle: "short" }));
    if (d.getDay() === 5) line("É sexta. Não faça deploy. 🙏", "warn");
  },
  history() { state.history.forEach((h, i) => line(`${String(i + 1).padStart(4)}  ${h}`, "dim")); },
  echo(args) { line(args.join(" ")); },
  man(args) { line(MAN[args[0]] || `Nenhuma entrada de manual para ${args[0] || "isso"}. Tente perguntar ao pato de borracha. 🦆`); },
  fortune() { line(`🥠 ${pick(FACTS)}`, "hl"); },
  ls(args) {
    const all = args.includes("-a") || args.includes("-la") || args.includes("-al");
    const target = args.find((a) => !a.startsWith("-"));
    const r = resolve(target);
    if (!r) { sfx.err(); line(`ls: não foi possível acessar '${target}': Arquivo ou diretório inexistente`, "err"); return; }
    if (r.node.t === "f") { line(target); return; }
    const isProjects = r.parts.length === 1 && r.parts[0] === "projetos";
    if (isProjects) {
      SERIES.forEach((p, i) => linkLine(`${i + 1}. ${p.id}/  — `, p.name, p.url));
      line("(abra com: open <projeto>)", "dim");
      return;
    }
    const names = Object.entries(r.node.c).filter(([, n]) => all || !n.hidden).map(([k, n]) => (n.t === "d" ? `${k}/` : k));
    line([...(all ? ["./", "../"] : []), ...names].join("  "));
  },
  cd(args) {
    const r = resolve(args[0] || "~");
    if (!r || r.node.t !== "d") { sfx.err(); line(`cd: ${args[0]}: Diretório inexistente`, "err"); return; }
    state.cwd = r.parts;
    updatePrompt();
  },
  cat(args) {
    if (!args[0]) { line("cat: diga qual arquivo. Os gatos também não sabem ler mentes. 🐈", "dim"); return; }
    const r = resolve(args[0]);
    if (!r) { sfx.err(); line(`cat: ${args[0]}: Arquivo ou diretório inexistente`, "err"); return; }
    if (r.node.t === "d") { sfx.err(); line(`cat: ${args[0]}: É um diretório`, "err"); return; }
    pre(r.node.read(), args[0].includes("certificado") && state.done ? "hl" : "ok");
  },
  async sudo(args) {
    const rest = args.join(" ");
    if (/^rm -rf/.test(rest)) return COMMANDS.rm(args.slice(1));
    sfx.err();
    line(`${USER} não está no arquivo sudoers. Este incidente será reportado.`, "err");
  },
  async git(args) {
    const sub = args[0];
    if (sub === "status") {
      line("Na branch main");
      line(`Seu branch está ${state.idx} missões à frente de 'origin/preguiça'.`);
      line("nada a commitar, sua consciência está limpa");
    } else if (sub === "log") {
      SERIES.forEach((p) => linkLine(`commit ${p.hash}  `, `${p.name} — ${p.desc}`, p.url));
      line("commit HEAD      TERMINAL.sh — você está aqui", "hl");
    } else if (sub === "push") {
      sfx.err();
      line(" ! [rejected]        main -> main (fetch first)", "err");
      line("dica: atualize sua autoestima antes (git pull --rebase)", "warn");
    } else if (sub === "pull") {
      line("Already up to date.");
    } else if (sub === "blame") {
      await blameRun();
      line("Ah. Foi você. 😬", "hl");
    } else if (sub === "commit") {
      line("[main 0badc0d] ajustes");
      line(" 1 file changed, 0 insertions(+), 0 sentido(-)", "dim");
    } else {
      line("uso: git status | log | push | pull | blame | commit", "dim");
    }
  },
  async vim(args) { await vim(args[0] || "sem_nome.txt"); line("Você saiu do Vim. Anote isso no currículo. 🏆", "hl"); },
  async vi(args) { await COMMANDS.vim(args); },
  async nano(args) { line("nano? Aqui é raiz. Abrindo o vim…", "warn"); await sleep(600); await COMMANDS.vim(args); },
  emacs() { line("Emacs é um ótimo sistema operacional. Só falta um bom editor. (piada antiga, desculpa)", "dim"); },
  exit() {
    if (!state.done) { sfx.err(); line("logout negado: ainda há missões. (E não existe saída. A simulação avisou.)", "err"); return; }
    line(`Até logo, ${NAME}! (Brincadeira: para jogar de novo, digite reboot.)`, "hl");
  },
  logout() { COMMANDS.exit(); },
  async rm(args) {
    const a = args.join(" ");
    if (!/-rf|-fr/.test(a) || !/(^|\s)(\/|~|\*|\.)(\s|$)/.test(a)) { line("rm: não vou apagar nada. Tenho apego emocional aos arquivos.", "dim"); return; }
    for (const p of ["/home/" + USER + "/motivacao", "/usr/bin/cafe", "/etc/fim_de_semana", "/var/log/desculpas", "/boot/vontade_de_trabalhar"]) {
      line(`removido '${p}'`, "err");
      sfx.key();
      await sleep(260);
    }
    document.getElementById("crt").classList.add("is-shake");
    setTimeout(() => document.getElementById("crt").classList.remove("is-shake"), 450);
    tab.flash("💥 rm -rf /");
    await sleep(500);
    line("Brincadeira. Isto é um quiz. Respira. 😮‍💨", "hl");
  },
  async make(args) {
    if (!args[0]) { line("make: *** Nenhum alvo especificado. (Dica: café é um ótimo alvo.)", "err"); return; }
    if (norm(args[0]) !== "cafe") { line(`make: *** Não há regra para processar o alvo '${args[0]}'.`, "err"); return; }
    await progressBar("Compilando café", 1300);
    pre(MUG.join("\n"), "hl");
    const first = !state.egg;
    state.egg = true;
    sfx.fanfare();
    line(first ? "🥚 Segredo encontrado! O café foi compilado sem warnings." : "Café recompilado. Continua delicioso.", "hl");
    tab.icon("☕");
    tab.flash("☕ café compilado!", 4000);
  },
  async ping(args) {
    const host = args[0] || "localhost";
    if (norm(host) === "cafe") { line("PING cafe: resposta imediata ☕ (tempo=0 ms, sempre disponível)", "hl"); return; }
    line(`PING ${host}: 56 bytes de dados`);
    for (let i = 1; i <= 4; i++) {
      await sleep(350);
      line(`64 bytes de ${host}: icmp_seq=${i} tempo=${rand(8, 60).toFixed(1)} ms`);
    }
    line(`--- ${host}: 4 pacotes enviados, 4 recebidos, 0% de desânimo ---`, "dim");
  },
  sysinfo() {
    const logo = ["  .-------.  ", "  | >_    |  ", "  |       |  ", "  '-------'  ", "             ", "             "];
    const info = [
      `${USER}@sagaz`,
      "OS: SagazOS (temporada 5)",
      "Kernel: café-6.6",
      `Shell: sagaz-sh · missão ${Math.min(state.idx + 1, MISSIONS.length)}/${MISSIONS.length}`,
      `Pacotes: ${SERIES.length} quizzes (ls ~/projetos)`,
      "Memória: 640 KB (deve bastar)",
    ];
    pre(logo.map((l, i) => `${l} ${info[i] || ""}`).join("\n"), "hl");
  },
  bolachasay(args) {
    const msg = args.join(" ") || "biscoito ou bolacha?";
    const bar = "─".repeat(Array.from(msg).length + 2);
    pre([`┌${bar}┐`, `│ ${msg} │`, `└${bar}┘`, "     \\", "      \\   .--------.", "          / o    o  \\", "         |    o   o  |", "          \\__o_____/"].join("\n"));
  },
  async sl() {
    const train = ["   ___ ____         ", "  |___|____|___     ", "  | [] [] [] |>     ", "  o--o----o--o      "];
    const d = pre("");
    const width = isSmall() ? 34 : 60;
    for (let x = width; x > -24; x -= 2) {
      d.textContent = train.map((l) => (x >= 0 ? " ".repeat(x) + l : l.slice(-x))).join("\n");
      await sleep(45);
    }
    d.remove();
    line("Você digitou sl em vez de ls. Um trem passou. 🚂", "warn");
  },
  async matrix() {
    const d = pre("", "ok");
    const cols = isSmall() ? 30 : 60;
    const chars = "ｱｲｳｴｵｶｷｸｹｺ0123456789";
    for (let f = 0; f < 30; f++) {
      d.textContent = Array.from({ length: 8 }, () => Array.from({ length: cols }, () => (Math.random() < 0.35 ? chars[Math.floor(Math.random() * chars.length)] : " ")).join("")).join("\n");
      await sleep(70);
    }
    d.remove();
    linkLine("Sentiu saudade da chuva? → ", "Simulação 99", SERIES[3].url);
  },
  tema(args) {
    const t = norm(args[0] || "");
    const ok = ["verde", "ambar", "branco", "rosa"];
    if (!ok.includes(t)) { line(`uso: tema ${ok.join(" | ")}`, "dim"); return; }
    document.documentElement.dataset.theme = t === "verde" ? "" : t;
    line(`Tema ${t} aplicado.`);
  },
  som() { const on = sfx.toggle(); syncSoundBtn(); line(on ? "Som ligado. 🔊" : "Som desligado. 🔇"); },
  open(args) {
    const p = SERIES.find((s) => s.id === norm(args[0] || "") || norm(s.name) === norm(args.join(" ")));
    if (!p) { line(`open: projeto desconhecido. Opções: ${SERIES.map((s) => s.id).join(", ")}`, "dim"); return; }
    window.open(p.url, "_blank", "noopener");
    linkLine("Abrindo em nova aba: ", p.name, p.url);
  },
  devtools() { openDevtools(); },
  inspecionar() { openDevtools(); },
  async reboot() {
    line("Reiniciando…", "warn");
    await sleep(700);
    Object.assign(state, { idx: 0, score: 0, nos: 0, done: false, cwd: [], pending: null, pendingChips: null, testRuns: 0, autoNoticed: false });
    out.replaceChildren();
    updatePrompt();
    await boot(true);
  },
};
COMMANDS.neofetch = COMMANDS.sysinfo;
COMMANDS.quit = COMMANDS.exit;

async function runCommand(text) {
  // Suporta "a && b"
  for (const part of text.split("&&").map((p) => p.trim()).filter(Boolean)) {
    const [name, ...args] = part.split(/\s+/);
    const key = norm(name);
    const fn = COMMANDS[key];
    if (fn) { await run(() => fn(args)); continue; }
    if (/^[sn]$/.test(key) || YES.includes(key) || NO.includes(key)) {
      line("Não há nenhuma pergunta de sim/nao aberta agora. Digite 'missao' para ver a atual.", "dim");
      return;
    }
    sfx.err();
    line(`bash: ${name}: command not found`, "err");
    const best = Object.keys(COMMANDS).map((c) => [c, lev(key, c)]).sort((a, b) => a[1] - b[1])[0];
    if (best && best[1] <= 2) {
      line(`Você quis dizer: ${best[0]}?`, "warn");
      tab.flash(`Você quis dizer: ${best[0]}?`);
    }
    return;
  }
}

/* ---------- Entrada ---------- */
async function handle(raw) {
  const text = raw.trim();
  // Em modos especiais (vim, senha) a linha vai para quem está esperando
  if (state.waiter) {
    echo(text);
    const w = state.waiter;
    state.waiter = null;
    // Volta a travar enquanto a ação continua (o vim reabre se pedir outra linha)
    if (state.busy) input.disabled = true;
    w(text);
    return;
  }
  if (state.busy || !state.bootDone) return;
  echo(text);
  if (!text) return;
  state.history.push(text);
  state.hIdx = state.history.length;
  if (state.pending) {
    const p = state.pending;
    state.pending = null;
    if (await p(text)) return;
  }
  const m = current();
  if (m && (await tryMission(m, text))) return;
  await runCommand(text);
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = input.value;
  input.value = "";
  sfx.enter();
  handle(v);
});

input.addEventListener("keydown", (e) => {
  if (e.key.length === 1) sfx.key();
  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    if (!state.history.length || state.mode !== "shell") return;
    e.preventDefault();
    state.hIdx = Math.max(0, Math.min(state.history.length, state.hIdx + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = state.history[state.hIdx] || "";
  } else if (e.key === "Tab") {
    e.preventDefault();
    complete();
  } else if (e.key === "l" && e.ctrlKey) {
    e.preventDefault();
    out.replaceChildren();
  } else if (e.key === "c" && e.ctrlKey && !window.getSelection().toString()) {
    e.preventDefault();
    echo(`${input.value}^C`);
    input.value = "";
  }
});

// Tab: completa comandos, arquivos e opções da missão
function complete() {
  const v = input.value;
  const parts = v.split(" ");
  const last = parts[parts.length - 1];
  let pool;
  if (parts.length === 1) {
    const m = current();
    pool = [...Object.keys(COMMANDS), ...(m && m.type === "multi" ? m.options.map((o) => o.cmd) : m ? ["sim", "nao"] : [])];
  } else {
    const dir = last.includes("/") ? last.slice(0, last.lastIndexOf("/") + 1) : "";
    const r = resolve(dir);
    pool = r && r.node.t === "d" ? Object.entries(r.node.c).map(([k, n]) => dir + k + (n.t === "d" ? "/" : "")) : [];
  }
  const hits = pool.filter((p) => p.toLowerCase().startsWith(last.toLowerCase()));
  if (hits.length === 1) {
    parts[parts.length - 1] = hits[0];
    input.value = parts.join(" ") + (hits[0].endsWith("/") ? "" : " ");
  } else if (hits.length > 1) {
    echo(v);
    line(hits.join("  "), "dim");
  }
}

/* ---------- Chips (comandos sugeridos, ótimos no celular) ---------- */
function renderChips() {
  const box = $("chips");
  const m = current();
  let list;
  if (state.mode === "vim") list = [":q!", ":wq", "socorro"];
  else if (state.mode === "password") list = ["admin123", "hunter2", "senha"];
  else if (state.pending && state.pendingChips) list = state.pendingChips;
  else if (m && m.type === "multi") list = m.options.map((o) => o.cmd);
  else if (m) list = ["sim", "nao"];
  else list = ["cat certificado.txt", "ls ~/projetos", "ls -a", "fortune", "sysinfo", "reboot"];
  const extras = m ? ["help", "ls"] : ["help"];
  box.replaceChildren(...[...list, ...extras].map((cmd, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `chip${i < list.length ? " chip--main" : ""}`;
    b.textContent = cmd;
    b.addEventListener("click", () => {
      if (state.busy && !state.waiter) return;
      sfx.enter();
      handle(cmd);
    });
    return b;
  }));
}

/* ===============================================================
 * DevTools falso (e um recado para quem abrir o de verdade)
 * ============================================================= */
function openDevtools() {
  if (document.querySelector(".devtools")) return;
  const panel = document.createElement("section");
  panel.className = "devtools";
  panel.setAttribute("aria-label", "DevTools de mentirinha");
  const head = document.createElement("div");
  head.className = "devtools__head";
  const tabs = ["Elements", "Console"].map((n, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = n;
    b.className = i === 0 ? "is-on" : "";
    return b;
  });
  const close = document.createElement("button");
  close.type = "button";
  close.className = "devtools__close";
  close.textContent = "✕";
  close.setAttribute("aria-label", "Fechar DevTools");
  head.append(...tabs, close);
  const body = document.createElement("pre");
  body.className = "devtools__body";
  // O "Console" inspeciona a missão atual e entrega a melhor resposta
  const m = current();
  const best = m && (m.type === "multi" ? m.options.reduce((a, b) => (b.pts > a.pts ? b : a)).cmd : "sim");
  const views = {
    Elements: [
      '<html lang="pt-BR">',
      "  <body>",
      '    <div class="missao" data-respostas-validas="sim">',
      "      <button>sim</button>",
      "      <button hidden>não</button>   <!-- removido em produção -->",
      "    </div>",
      "    <!-- TODO: parar de esconder o 'não' (nunca) -->",
      "  </body>",
      "</html>",
    ].join("\n"),
    Console: [
      "> nao",
      "✖ Uncaught ReferenceError: nao is not defined",
      "> sim",
      "← true",
      "> 0.1 + 0.2",
      "← 0.30000000000000004",
      `> typeof ${USER}`,
      "← 'sagaz'",
      ...(m ? [`> missao[${state.idx + 1}].respostaMaisSagaz`, `← '${best}'   // psiu, não conta pra ninguém`] : ["> missoes.restantes", "← 0"]),
    ].join("\n"),
  };
  const show = (n) => { body.textContent = views[n]; tabs.forEach((t) => t.classList.toggle("is-on", t.textContent === n)); };
  tabs.forEach((t) => t.addEventListener("click", () => show(t.textContent)));
  show("Elements");
  close.addEventListener("click", () => { panel.remove(); input.focus({ preventScroll: true }); });
  panel.append(head, body);
  document.body.append(panel);
  close.focus();
  line("DevTools aberto (de mentirinha). Olhe a aba Console… e o DevTools de verdade também tem um recado. 👀", "dim");
}

/* ===============================================================
 * Banner de cookies: o "Recusar" vira "Aceitar", e chovem bolachas
 * ============================================================= */
function cookieBanner() {
  if (document.querySelector(".cookies")) return;
  const box = document.createElement("section");
  box.className = "cookies";
  box.setAttribute("aria-label", "Aviso de cookies");
  const p = document.createElement("p");
  p.textContent = "🍪 Este terminal usa cookies. Dos de verdade: com gotas de chocolate.";
  const row = document.createElement("div");
  row.className = "cookies__btns";
  const yes = document.createElement("button");
  yes.type = "button";
  yes.textContent = "Aceitar";
  const no = document.createElement("button");
  no.type = "button";
  no.textContent = "Recusar";
  const labels = ["Aceitar", "Aceitar com leite", "Aceitar duas", "Aceitar o pacote"];
  let k = 0;
  // Ao chegar perto (mouse, foco ou toque), o "Recusar" muda de ideia
  const flip = () => {
    if (no.dataset.flipped) return;
    no.dataset.flipped = "1";
    no.textContent = labels[++k % labels.length];
    tab.flash("🍪 recusar cookies? aqui não");
  };
  no.addEventListener("pointerenter", flip);
  no.addEventListener("focus", flip);
  no.addEventListener("pointerdown", flip);
  const accept = () => {
    box.remove();
    cookieRain();
    tab.icon("🍪");
    tab.flash("🍪 nham nham", 2500);
    setTimeout(() => { if (!state.done) tab.progress(state.idx, MISSIONS.length); }, 2600);
    line(`[cookies] ${no.dataset.flipped ? "Recusa convertida em aceite. " : ""}Cookies aceitos. Nenhum dado coletado; só migalhas. 🍪`, "dim");
    input.focus({ preventScroll: true });
  };
  yes.addEventListener("click", accept);
  no.addEventListener("click", accept);
  row.append(no, yes);
  box.append(p, row);
  document.body.append(box);
}

function cookieRain() {
  sfx.ok();
  if (reduceMotion) return;
  const layer = document.createElement("div");
  layer.className = "rain";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 28; i++) {
    const c = document.createElement("span");
    c.textContent = "🍪";
    c.style.left = `${rand(0, 96)}%`;
    c.style.fontSize = `${rand(18, 38)}px`;
    c.style.animationDuration = `${rand(1.6, 3)}s`;
    c.style.animationDelay = `${rand(0, 0.8)}s`;
    c.style.setProperty("--spin", `${rand(-540, 540)}deg`);
    layer.append(c);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 4200);
}
COMMANDS.cookies = () => { cookieBanner(); };

console.log("%cOlá, dev curioso(a)! 👀", "font: bold 18px monospace; color: #33ff88; background: #050b07; padding: 6px 10px;");
console.log("Você abriu o DevTools de verdade. Respeito. Recado secreto: digite 'make cafe' no terminal. ☕");

/* ---------- A aba percebe quando você sai ---------- */
let awayAt = 0;
let awayTimer = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    awayAt = performance.now();
    let k = 0;
    const msgs = [`👀 Volta, ${NAME}!`, "o prompt está esperando…", "sentimos sua falta 🥺"];
    awayTimer = setInterval(() => { document.title = msgs[k++ % msgs.length]; }, 1500);
    tab.icon("🥺");
  } else {
    clearInterval(awayTimer);
    document.title = tab.base;
    if (state.done) tab.icon("🏅");
    else tab.progress(state.idx, MISSIONS.length);
    const secs = Math.round((performance.now() - awayAt) / 1000);
    if (awayAt && secs >= 4 && state.bootDone && !state.busy) {
      line(`[sistema] você ficou ${secs}s fora. Retomar o foco leva, em média, ~23 min. (Sem pressão.)`, "dim");
    }
  }
});

/* ---------- Botão de som ---------- */
function syncSoundBtn() {
  const b = $("soundBtn");
  b.textContent = sfx.on ? "🔊" : "🔇";
  b.setAttribute("aria-pressed", String(sfx.on));
  b.setAttribute("aria-label", sfx.on ? "Desligar som" : "Ligar som");
}
$("soundBtn").addEventListener("click", () => { sfx.toggle(); syncSoundBtn(); input.focus({ preventScroll: true }); });
termEl.addEventListener("click", () => { if (!window.getSelection().toString()) input.focus({ preventScroll: true }); });

/* ===============================================================
 * Boot e final
 * ============================================================= */
const BANNER = [
  " _____ _____ ____  __  __ ___ _   _    _    _         _     ",
  "|_   _| ____|  _ \\|  \\/  |_ _| \\ | |  / \\  | |    ___| |__  ",
  "  | | |  _| | |_) | |\\/| || ||  \\| | / _ \\ | |   / __| '_ \\ ",
  "  | | | |___|  _ <| |  | || || |\\  |/ ___ \\| |___\\__ \\ | | |",
  "  |_| |_____|_| \\_\\_|  |_|___|_| \\_/_/   \\_\\_____|___/_| |_|",
];

let skipBoot = false;
async function boot(quick = false) {
  state.bootDone = false;
  input.disabled = true;
  const wait = (ms) => (skipBoot || quick ? Promise.resolve() : sleep(ms));
  tab.setBase("TERMINAL.sh · iniciando…");
  tab.icon(">_");
  const services = [
    ["[  OK  ] Started Café Daemon (cafed).", "ok"],
    [`[  OK  ] Mounted /home/${USER}.`, "ok"],
    ["[  OK  ] Reached target Sagacidade.", "ok"],
    ["[FALHOU] Failed to start Motivação de Segunda-feira.service", "err"],
    ["[  OK  ] Started Agente Sharp Watchdog (inofensivo, juramos).", "ok"],
    [`[  OK  ] Loaded ${SERIES.length} quizzes anteriores em ~/projetos.`, "ok"],
  ];
  for (const [t, c] of services) {
    line(t, c);
    await wait(260);
  }
  line("");
  const login = line("sagaz login: ", "ok");
  for (const ch of USER) { login.textContent += ch; await wait(70); }
  const pass = line("Password: ", "ok");
  for (let i = 0; i < 8; i++) { pass.textContent += "*"; await wait(60); }
  await wait(300);
  line("Senha aceita. (Era 'admin123'. Sempre é.)", "dim");
  line("");
  if (isSmall()) pre("[ TERMINAL.sh ]", "hl");
  else pre(BANNER.join("\n"), "hl");
  line("");
  line(`Bem-vindo(a) ao TERMINAL.sh, ${NAME}.`, "hl");
  line("São 12 missões. Responda digitando o comando ou o número da opção.");
  line("Digite 'help' para ver tudo o que dá para fazer. Dica: nem todo arquivo aparece no ls.", "dim");
  line("");
  state.bootDone = true;
  updatePrompt();
  printMission();
  input.disabled = false;
  if (!isSmall()) input.focus({ preventScroll: true });
  if (!quick) setTimeout(cookieBanner, 1500);
}

async function finale() {
  line("Todas as 12 missões concluídas. ✔", "hl");
  await sleep(500);
  await autoType("./gerar_certificado.sh");
  await progressBar("Compilando sagacidade", 1000);
  await progressBar("Assinando com GPG (Gerador de Piadas Gratuitas)", 900);
  state.done = true;
  pre(certText(), "hl");
  sfx.fanfare();
  tab.setBase("🏅 TERMINAL.sh · certificado emitido");
  tab.icon("🏅");
  tab.marquee(`🎉 CERTIFICADO EMITIDO · ${NAME} · ${RANKS.find(([min]) => Math.min(1, state.score / MAX) >= min)[1]} · `);
  await fireworks();
  line("Certificado salvo em ~/certificado.txt", "dim");
  line("Agora o terminal é seu. Experimente: ls ~/projetos (a série inteira), ls -a, fortune, sysinfo, sl, devtools.", "ok");
  line("Para jogar de novo: reboot", "dim");
}

async function fireworks() {
  if (reduceMotion) return;
  const W = isSmall() ? 30 : 56, H = 9;
  const d = pre("", "warn");
  const bursts = [];
  for (let f = 0; f < 34; f++) {
    if (f % 6 === 0) bursts.push({ x: Math.floor(rand(4, W - 4)), y: Math.floor(rand(2, H - 2)), r: 0 });
    const grid = Array.from({ length: H }, () => Array(W).fill(" "));
    for (const b of bursts) {
      b.r += 0.6;
      for (let a = 0; a < 12; a++) {
        const x = Math.round(b.x + Math.cos((a / 12) * Math.PI * 2) * b.r * 2);
        const y = Math.round(b.y + Math.sin((a / 12) * Math.PI * 2) * b.r);
        if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = b.r < 2 ? "*" : b.r < 3.5 ? "+" : ".";
      }
    }
    d.textContent = grid.map((r) => r.join("")).join("\n");
    await sleep(80);
  }
  d.remove();
}

// Qualquer tecla/clique acelera o boot
window.addEventListener("keydown", () => { if (!state.bootDone) skipBoot = true; });
window.addEventListener("pointerdown", () => { if (!state.bootDone) skipBoot = true; });

syncSoundBtn();
updatePrompt();
boot();
