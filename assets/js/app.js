// Adivinha Livro — Lado do cliente (JS)
const DEFAULT_BOOKS = [
  {titulo:"Dom Casmurro", autor:"Machado de Assis", ano:1899, genero:"Romance", descricao:"Ciúmes, memória e ambiguidade.", pais:"Brasil"},
  {titulo:"O Pequeno Príncipe", autor:"Antoine de Saint-Exupéry", ano:1943, genero:"Fábula/Infantojuvenil", descricao:"Amizade, olhar de criança e sentido da vida.", pais:"França"},
  {titulo:"1984", autor:"George Orwell", ano:1949, genero:"Distopia", descricao:"Vigilância estatal e controle do pensamento.", pais:"Reino Unido"},
  {titulo:"A Revolução dos Bichos", autor:"George Orwell", ano:1945, genero:"Sátira/Novela", descricao:"Animais tomam a granja e criam seu regime.", pais:"Reino Unido"},
  {titulo:"O Hobbit", autor:"J. R. R. Tolkien", ano:1937, genero:"Fantasia", descricao:"Uma aventura inesperada até a Montanha Solitária.", pais:"Reino Unido"},
  {titulo:"Orgulho e Preconceito", autor:"Jane Austen", ano:1813, genero:"Romance", descricao:"Costumes, ironia social e um certo Sr. Darcy.", pais:"Reino Unido"},
  {titulo:"A Metamorfose", autor:"Franz Kafka", ano:1915, genero:"Novela/Existencialismo", descricao:"Um homem acorda transformado em inseto.", pais:"Áustria (Império Austro-Húngaro)"},
  {titulo:"Cem Anos de Solidão", autor:"Gabriel García Márquez", ano:1967, genero:"Realismo mágico", descricao:"A saga dos Buendía em Macondo.", pais:"Colômbia"},
  {titulo:"Os Miseráveis", autor:"Victor Hugo", ano:1862, genero:"Romance histórico", descricao:"Justiça, redenção e a França do século XIX.", pais:"França"},
  {titulo:"A Menina que Roubava Livros", autor:"Markus Zusak", ano:2005, genero:"Romance histórico", descricao:"Narrado pela Morte na Alemanha nazista.", pais:"Austrália/Alemanha"},
  {titulo:"Harry Potter e a Pedra Filosofal", autor:"J. K. Rowling", ano:1997, genero:"Fantasia", descricao:"O começo da vida de um jovem bruxo.", pais:"Reino Unido"},
  {titulo:"O Nome do Vento", autor:"Patrick Rothfuss", ano:2007, genero:"Fantasia", descricao:"Kvothe narra sua própria lenda.", pais:"Estados Unidos"},
  {titulo:"O Código Da Vinci", autor:"Dan Brown", ano:2003, genero:"Suspense", descricao:"Quebra-cabeças, arte e sociedades secretas.", pais:"Estados Unidos"},
  {titulo:"Capitães da Areia", autor:"Jorge Amado", ano:1937, genero:"Romance", descricao:"Meninos de rua em Salvador.", pais:"Brasil"},
  {titulo:"Grande Sertão: Veredas", autor:"João Guimarães Rosa", ano:1956, genero:"Romance", descricao:"Travessias, jagunços e metafísica no sertão.", pais:"Brasil"},
];

const STOPWORDS = new Set(["o","a","os","as","de","do","da","dos","das","e","um","uma","uns","umas"]);
const $ = sel => document.querySelector(sel);

// ======= Normalização e utilidades =======
function norm(s){
  if(!s) return "";
  return s.normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g," ")
    .replace(/\s+/g," ")
    .trim();
}
function keywords(s){ return norm(s).split(" ").filter(w => w && !STOPWORDS.has(w)); }

function initials(name){
  return (name||"").split(/\s+/).filter(Boolean).map(p=>p[0]?.toUpperCase()).join(". ") + (name? ".":"");
}

function titlePattern(title){
  let out = ""; let startWord = true;
  for(const ch of title){
    if(/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(ch)){
      if(startWord){ out += ch.toUpperCase(); startWord=false; }
      else out += "_";
    } else {
      out += ch;
      startWord = true;
    }
  }
  return out;
}

function bigrams(s){
  const n = s.length, set = new Set();
  for(let i=0;i<n-1;i++) set.add(s.slice(i,i+2));
  return set;
}
function jaccard(a,b){
  const A = bigrams(a), B = bigrams(b);
  let inter = 0;
  for(const g of A) if(B.has(g)) inter++;
  const uni = A.size + B.size - inter;
  return uni ? inter/uni : 0;
}

function isCorrect(guess, title){
  const g = norm(guess), t = norm(title);
  if(!g) return false;
  if(g === t) return true;
  if(t.includes(g) && g.length >= Math.max(3, Math.floor(t.length*0.7))) return true;
  if(g.includes(t) && t.length >= Math.max(3, Math.floor(g.length*0.7))) return true;
  if(jaccard(g,t) >= 0.82) return true;

  const gw = new Set(keywords(guess)), tw = new Set(keywords(title));
  let inter = 0; for(const w of gw) if(tw.has(w)) inter++;
  return inter >= Math.max(2, Math.floor(tw.size/2));
}

function buildHints(book){
  const tips = [];
  const g = book.genero || "Gênero desconhecido";
  const p = book.pais || "País desconhecido";
  tips.push(`Gênero/Estilo: <strong>${escapeHTML(g)}</strong> &nbsp;|&nbsp; Origem: <strong>${escapeHTML(p)}</strong>`);
  if(book.ano) tips.push(`Ano de publicação: <strong>${book.ano}</strong>`);
  if(book.autor) tips.push(`Iniciais do autor: <strong>${escapeHTML(initials(book.autor))}</strong>`);
  tips.push(`Padrão do título: <span class="title-reveal">${escapeHTML(titlePattern(book.titulo))}</span>`);
  if(book.descricao) tips.push(`Dica temática: <em>${escapeHTML(book.descricao)}</em>`);
  return tips;
}

function escapeHTML(s){
  return (s??"").toString().replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
}

function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

// ======= CSV =======
function parseCSV(text){
  const rows=[]; let row=[]; let field=""; let inQuotes=false;
  for(let i=0;i<text.length;i++){
    const ch = text[i];
    if(ch === '"'){
      if(inQuotes && text[i+1] === '"'){ field += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if(ch === ',' && !inQuotes){
      row.push(field); field="";
    } else if((ch === '\n' || ch === '\r') && !inQuotes){
      if(field!=="" || row.length){ row.push(field); rows.push(row); row=[]; field=""; }
    } else {
      field += ch;
    }
  }
  if(field!=="" || row.length){ row.push(field); rows.push(row); }
  return rows;
}
function csvToBooks(csvText){
  const rows = parseCSV(csvText).filter(r => r.length && r.some(x=>x.trim()!==""));
  if(!rows.length) return [];
  const header = rows[0].map(h=>norm(h));
  const iTitulo = header.findIndex(h => ["titulo","título","title"].includes(h));
  const iAutor  = header.findIndex(h => ["autor","author"].includes(h));
  const iAno    = header.findIndex(h => ["ano","year"].includes(h));
  const iGenero = header.findIndex(h => ["genero","gênero","genre","genero/genre"].includes(h));
  const iDesc   = header.findIndex(h => ["descricao","descrição","description"].includes(h));
  const iPais   = header.findIndex(h => ["pais","país","country"].includes(h));
  if(iTitulo<0 || iAutor<0) return [];
  const out=[];
  for(let r=1;r<rows.length;r++){
    const line = rows[r];
    const get = (i)=> (line[i]??"").toString().trim();
    const titulo = get(iTitulo), autor = get(iAutor);
    if(!titulo || !autor) continue;
    let ano = parseInt(get(iAno)); if(Number.isNaN(ano)) ano = undefined;
    out.push({
      titulo, autor, ano,
      genero: get(iGenero),
      descricao: get(iDesc),
      pais: get(iPais)
    });
  }
  return out;
}

// ======= Estado =======
let pool = [];
let rounds = 5;
let roundNow = 0;
let current = null;
let tips = [];
let tipIdx = 0;
let tries = 5;
let roundPoints = 10;
let totalPoints = 0;
let playerName = "";

// ======= DOM =======
const elHiName = $("#hi-name"), elHiPoints = $("#hi-points");
const elRoundNow = $("#round-now"), elRoundTotal = $("#round-total");
const elSetup = $("#setup"), elGame = $("#game"), elOver = $("#game-over");
const elCsv = $("#csv"), elCsvInfo = $("#csv-info");
const elRounds = $("#rounds"); const elPlayer = $("#player");
const elBtnStart = $("#btn-start");
const elTips = $("#tips"); const elStatus = $("#status");
const elTries = $("#tries"); const elRoundPts = $("#round-points"); const elTotal = $("#total-points");
const elGuess = $("#guess"); const elBtnGuess = $("#btn-guess");
const elBtnHint = $("#btn-hint"); const elBtnSkip = $("#btn-skip");
const elBtnEnd = $("#btn-end"); const elBar = $("#bar"); const elBookIdx = $("#book-idx");
const elPlayed = $("#played"); const elFinal = $("#final-points"); const elHiMsg = $("#hi-msg");
const elBtnRestart = $("#btn-restart");

// ======= Highscore =======
const HI_KEY = "adivinha_livros_highscore";
function loadHi(){
  try{
    const raw = localStorage.getItem(HI_KEY);
    if(!raw) return null;
    return JSON.parse(raw);
  }catch{ return null; }
}
function saveHi(name, points){
  try{
    localStorage.setItem(HI_KEY, JSON.stringify({name, points}));
  }catch{}
}
function renderHi(){
  const hi = loadHi();
  if(hi){
    elHiName.textContent = hi.name || "—";
    elHiPoints.textContent = hi.points ?? 0;
  } else {
    elHiName.textContent = "—";
    elHiPoints.textContent = "0";
  }
}

// ======= Fluxo =======
let customBooks = null;

elCsv.addEventListener("change", async (e)=>{
  const file = e.target.files?.[0];
  if(!file){ elCsvInfo.textContent = ""; customBooks = null; return; }
  const text = await file.text();
  const books = csvToBooks(text);
  if(!books.length){
    elCsvInfo.innerHTML = `<span class="bad">Não consegui ler títulos/autores. Verifique o cabeçalho.</span>`;
    customBooks = null;
  } else {
    customBooks = books;
    elCsvInfo.innerHTML = `<span class="good">Carregado ${books.length} livro(s) do CSV.</span>`;
  }
});

elBtnStart.addEventListener("click", ()=>{
  playerName = (elPlayer.value || "Jogador(a)").trim();
  const setRounds = parseInt(elRounds.value);
  rounds = Number.isFinite(setRounds) ? Math.max(1, setRounds) : 5;

  const source = (customBooks && customBooks.length) ? customBooks : DEFAULT_BOOKS;
  pool = shuffle(source).slice(0, Math.min(rounds, source.length));
  rounds = pool.length;

  totalPoints = 0; roundNow = 0;
  $("#round-total").textContent = rounds.toString();
  $("#total-points").textContent = "0";

  elSetup.hidden = true; elOver.hidden = true; elGame.hidden = false;
  nextRound();
});

elBtnEnd.addEventListener("click", endGame);
elBtnRestart.addEventListener("click", ()=>{
  elOver.hidden = true; elSetup.hidden = false; elGame.hidden = true;
});

elBtnHint.addEventListener("click", ()=>{
  if(!current) return;
  if(tipIdx + 1 < tips.length){
    tipIdx++; roundPoints = Math.max(1, roundPoints - 2);
    renderTips(); renderKpis();
  } else {
    flash(`Sem mais dicas!`, "warn");
  }
});

elBtnSkip.addEventListener("click", ()=>{
  if(!current) return;
  revealAnswer(false, `Pulou. O título era <strong>${escapeHTML(current.titulo)}</strong> (${escapeHTML(current.autor||"Autor desconhecido")}).`);
  setTimeout(nextRound, 900);
});

elBtnGuess.addEventListener("click", doGuess);
elGuess.addEventListener("keydown", (e)=>{ if(e.key === "Enter") doGuess(); });

function doGuess(){
  const val = elGuess.value.trim();
  if(!val) return;
  if(isCorrect(val, current.titulo)){
    totalPoints += roundPoints;
    revealAnswer(true, `Acertou! Era <strong>${escapeHTML(current.titulo)}</strong> de ${escapeHTML(current.autor||"Autor desconhecido")} (${current.ano ?? "?"}).`);
    setTimeout(nextRound, 900);
  } else {
    tries--; roundPoints = Math.max(1, roundPoints - 1);
    if(tries > 0){
      renderKpis();
      flash(`Ainda não. Tentativas restantes: ${tries} (pontos potenciais: ${roundPoints}).`, "warn");
    } else {
      revealAnswer(false, `Fim das tentativas! O título era <strong>${escapeHTML(current.titulo)}</strong> (${escapeHTML(current.autor||"Autor desconhecido")}).`);
      setTimeout(nextRound, 900);
    }
  }
}

function nextRound(){
  roundNow++;
  if(roundNow > rounds){ endGame(); return; }
  current = pool[roundNow-1];
  elBookIdx.textContent = String(roundNow);
  elRoundNow.textContent = String(roundNow);
  elRoundTotal.textContent = String(rounds);
  tries = 5; roundPoints = 10; tipIdx = 0; tips = buildHints(current);

  elGuess.value = ""; elGuess.focus();
  $("#status").innerHTML = `Digite seu palpite ou use <span class="kbd">Dica</span>, <span class="kbd">Pular</span>.`;
  renderKpis(); renderTips(); renderBar();
}

function endGame(){
  elGame.hidden = true; elOver.hidden = false;
  $("#played").textContent = String(roundNow-1);
  $("#final-points").textContent = String(totalPoints);

  const hi = loadHi();
  if(!hi || totalPoints > (hi.points||0)){
    saveHi(playerName, totalPoints);
    elHiMsg.innerHTML = `<span class="good">Novo recorde! Parabéns, ${escapeHTML(playerName)}.</span>`;
  } else {
    elHiMsg.innerHTML = `Recorde atual: <strong>${escapeHTML(hi.name||"—")}</strong> com <strong>${hi.points||0}</strong> pontos.`;
  }
  renderHi();
}

function renderTips(){
  elTips.innerHTML = "";
  for(let i=0;i<=tipIdx;i++){
    const div = document.createElement("div");
    div.className = "tip";
    div.innerHTML = tips[i];
    elTips.appendChild(div);
  }
}

function renderKpis(){
  elTries.textContent = String(tries);
  elRoundPts.textContent = String(roundPoints);
  elTotal.textContent = String(totalPoints);
  renderBar();
}

function renderBar(){
  const pct = Math.max(0, Math.min(100, (roundPoints/10)*100));
  elBar.style.width = pct + "%";
}

function revealAnswer(success, html){
  $("#status").innerHTML = `<span class="${success?'good':'bad'}">${html}</span>`;
  tipIdx = tips.length - 1;
  renderTips(); renderKpis();
}

function flash(msg, tone=""){
  $("#status").innerHTML = `<span class="${tone==='warn'?'warn':tone==='bad'?'bad':'muted'}">${escapeHTML(msg)}</span>`;
}

// Boot
(function boot(){
  // pinta logo com gradiente via CSS fallback
  const logo = document.querySelector(".logo");
  if(logo){
    logo.style.background = "conic-gradient(from 180deg at 50% 50%, #22d3ee, #a78bfa, #22d3ee)";
    logo.style.borderRadius = "10px";
  }
  renderHi();
  const hi = loadHi();
  if(hi?.name) document.querySelector("#player").value = hi.name;
})();
