/* EV7 Musikstudio – automatische Demo: die App bedient sich selbst und baut einen Song.
   Wird von index.html nur bei ?demo geladen. Speichert nichts (DEMO-Modus in index.html). */
(() => {
  const $ = s => document.querySelector(s);
  const A = window.EV7;
  const D = { speed: 1, paused: false, stop: false, step: 0, t: 0, ff: 0, gen: 0 };

  /* ---------- Oberfläche ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #dmBar{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 8px);z-index:96;width:min(720px,96vw);background:#fff;border:4px solid #141414;box-shadow:6px 6px 0 #d7262a;font-family:Barlow,sans-serif}
  #dmBar .t{display:flex;align-items:center;gap:8px;background:#141414;color:#fff;padding:4px 8px;font:400 15px Anton,sans-serif;letter-spacing:.06em;text-transform:uppercase}
  #dmBar .t span{flex:1}#dmBar .t i{font-style:normal;color:#f2c230}
  #dmCap{padding:10px 12px;font:600 18px/1.35 Barlow,sans-serif;color:#141414;min-height:3.2em}
  #dmCtl{display:flex;flex-wrap:wrap;gap:6px;padding:0 10px 10px;align-items:center}
  #dmCtl button{min-height:38px;padding:0 10px;font-size:14px;box-shadow:3px 3px 0 #1f8d8c}
  #dmCtl .sp{display:flex;align-items:center;gap:6px;font:600 14px 'Barlow Condensed',sans-serif;text-transform:uppercase}
  #dmCtl select{min-height:38px;border:3px solid #141414;font:600 15px Barlow,sans-serif;padding:0 4px;background:#fff}
  @media(max-width:600px){#dmCap{font-size:15px;padding:6px 10px;min-height:2.8em}#dmCtl{gap:5px;padding:0 8px 8px}#dmBar{top:calc(env(safe-area-inset-top) + 4px)}}
  #dmCtl button.on{background:#d7262a;color:#fff}
  #dmProg{height:6px;background:#e6e6e6}#dmProg i{display:block;height:100%;width:0;background:#d7262a;transition:width .3s}
  #dmCur{position:fixed;z-index:97;left:50%;top:50%;width:34px;height:34px;pointer-events:none;transition-property:left,top;transition-timing-function:cubic-bezier(.4,.1,.2,1);filter:drop-shadow(3px 3px 0 #d7262a)}
  #dmCur.clk::after{content:"";position:absolute;left:-14px;top:-14px;width:40px;height:40px;border-radius:50%;border:4px solid #f2c230;animation:dmR .45s ease-out}
  @keyframes dmR{from{transform:scale(.3);opacity:1}to{transform:scale(1.4);opacity:0}}
  #dmStart{position:fixed;inset:0;z-index:99;background:#d7262a;display:grid;place-items:center;padding:16px}
  #dmStart .b{background:#fff;border:4px solid #141414;box-shadow:10px 10px 0 #1f8d8c;padding:20px;max-width:520px;text-align:center}
  #dmStart h1{font:400 38px/1 Anton,sans-serif;text-transform:uppercase;color:#d7262a;text-shadow:3px 3px 0 #1f8d8c;margin:0 0 10px}
  #dmStart p{font:17px/1.45 Barlow,sans-serif;margin:0 0 16px}
  #dmStart .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
  .dmHi{outline:5px solid #f2c230!important;outline-offset:4px}
  @media (prefers-reduced-motion:reduce){#dmCur{transition:none!important}}`;
  document.head.appendChild(css);

  const bar = document.createElement('div');
  bar.id = 'dmBar';
  bar.innerHTML = `<div class="t"><span>Demo · So entsteht ein Song</span><i id="dmStep"></i></div><div id="dmProg"><i></i></div>
   <div id="dmCap">Gleich geht's los …</div>
   <div id="dmCtl"><button data-rw="25">«25 s</button><button data-rw="10">«10 s</button><button data-rw="5">«5 s</button><button id="dmPause">Pause</button><label class="sp">Tempo <select id="dmSp"><option value=".5">0,5×</option><option value=".75">0,75×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option><option value="2">2×</option></select></label>
    <button id="dmRe">Neu</button><button id="dmEnd">Ende</button></div>`;
  const cur = document.createElement('div');
  cur.id = 'dmCur';
  cur.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M3 2l17 9-7 2-3 7z" fill="#fff" stroke="#141414" stroke-width="2" stroke-linejoin="round"/></svg>';
  const start = document.createElement('div');
  start.id = 'dmStart';
  start.innerHTML = `<div class="b"><img src="logo.jpg" alt="" style="width:160px;border:3px solid #141414"><h1>Demo</h1>
   <p>Schau zu, wie in EV7 ein eigener Song entsteht: Stil wählen, Beat bauen, Muster und Song-Kette, Klänge, Mixer, Effekte, Spielfeld, aufnehmen und teilen.<br><br>
   Du kannst jederzeit pausieren und das Tempo ändern. Deine eigenen Einstellungen werden dabei nicht verändert.</p>
   <div class="row"><button class="big" id="dmGo">Demo starten</button><button id="dmNo">Zurück zur App</button></div></div>`;
  document.body.append(start, bar, cur);
  bar.hidden = true; cur.hidden = true;

  /* ---------- Zeitsteuerung ---------- */
  const tick = ms => new Promise(r => setTimeout(r, ms));
  let G = 0;
  const chk = g => { if (D.stop || g !== D.gen) throw 'stop'; };
  async function sleep(ms) { const g = D.gen; let left = ms;
    if (D.ff) { const take = Math.min(left, D.ff - D.t); if (take > 0) { D.t += take; left -= take; await tick(0); chk(g); } if (D.t >= D.ff) endFF(); }
    while (left > 0) { chk(g); await tick(50); chk(g); if (!D.paused) { const d = Math.min(left, 50 * D.speed); left -= d; D.t += d; } } }
  async function gate() { const g = D.gen; if (D.ff) { chk(g); return; } while (D.paused) { chk(g); await tick(100); } chk(g); }
  function endFF() { D.ff = 0; A.silent(false); cur.style.transitionDuration = '0ms'; }

  /* ---------- Aktionen ---------- */
  const q = s => typeof s === 'string' ? $(s) : s;
  let lastHi = null;
  function hi(el) { if (lastHi) lastHi.classList.remove('dmHi'); lastHi = el; if (el) el.classList.add('dmHi'); }
  async function moveTo(sel, dx = .5, dy = .5) {
    const el = q(sel); if (!el) return null; await gate();
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: D.ff ? 'auto' : 'smooth' }); await sleep(450);
    const r = el.getBoundingClientRect(), d = D.ff ? 0 : 650 / D.speed;
    cur.style.transitionDuration = d + 'ms'; cur.style.left = (r.left + r.width * dx) + 'px'; cur.style.top = (r.top + r.height * dy) + 'px';
    await sleep(700); hi(el); return el;
  }
  function ripple() { cur.classList.remove('clk'); void cur.offsetWidth; cur.classList.add('clk'); }
  async function click(sel, wait = 500) { const el = await moveTo(sel); if (!el) return; await gate(); ripple(); el.click(); await sleep(wait); }
  async function point(sel, wait = 400) { await moveTo(sel); await sleep(wait); }
  async function say(text) {
    await gate(); $('#dmCap').textContent = text;
    await sleep(1600 + text.length * 42);
  }
  function pe(el, type, x, y) { el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: type === 'pointerup' ? 0 : 1 })); }
  async function longPress(sel) {
    const el = await moveTo(sel); if (!el) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    ripple(); pe(el, 'pointerdown', x, y); await tick(750); pe(el, 'pointerup', x, y); await sleep(500);
  }
  async function drag(sel, fx0, fy0, path) {
    const el = await moveTo(sel, fx0, fy0); if (!el) return; const r = el.getBoundingClientRect();
    let x = r.left + r.width * fx0, y = r.top + r.height * fy0; ripple(); pe(el, 'pointerdown', x, y);
    for (const [fx, fy] of path) {
      const tx = r.left + r.width * fx, ty = r.top + r.height * fy, n = 14;
      for (let i = 1; i <= n; i++) { await gate(); const cx = x + (tx - x) * i / n, cy = y + (ty - y) * i / n; pe(el, 'pointermove', cx, cy); cur.style.transitionDuration = '0ms'; cur.style.left = cx + 'px'; cur.style.top = cy + 'px'; await sleep(45); }
      x = tx; y = ty;
    }
    pe(el, 'pointerup', x, y); await sleep(400);
  }
  async function tab(n) { await click(`nav [data-tab=${n}]`, 700); }
  const cell = (t, s) => `#grid .cell[data-t=${t}][data-s="${s}"]`;
  async function setCell(t, s, want) { const el = $(cell(t, s)); if (!el) return; const on = el.classList.contains('on'); if (on !== want) await click(el, 250); else await point(el, 150); }

  /* ---------- Drehbuch ---------- */
  const STEPS = [
    async () => { await say('Willkommen bei EV7! Wir bauen jetzt zusammen einen eigenen Song – du schaust einfach zu.'); },
    async () => { if (!$('#dock').classList.contains('min')) $('#dockMin').click(); await say('Zuerst wählen wir einen Stil. Für den Anfang ist Pop ideal: gerader Beat, bekannte Akkorde.'); await click('.sty[data-k=pop]', 600); },
    async () => { await say('Mit dem roten Knopf oben starten wir den Beat.'); await click('#play', 1200); },
    async () => { await say('Etwas schneller? Mit Plus wird das Tempo erhöht.'); for (let i = 0; i < 3; i++) { await point('#bpmUp', 80); ripple(); A.bpmSet(A.S().bpm + 2); await sleep(350); } },
    async () => { await say('Jetzt der Beat. Jedes Kästchen ist ein Schlag. Wir setzen eine zusätzliche Kick …'); await setCell('kick', 3, true); await setCell('kick', 6, true); },
    async () => { await say('Die HiHat: einmal tippen = geschlossen, zweimal = offen. Die offene sieht schraffiert aus.'); const el = $(cell('hat', 7)); if (el && !el.classList.contains('on')) await click(el, 300); await click(cell('hat', 7), 600); },
    async () => { await say('Lang drücken macht einen Schlag betont – er bekommt einen weißen Rahmen und klingt lauter.'); await longPress(cell('snare', 4)); },
    async () => { await say('Würfeln bringt kleine Überraschungen in den Beat. Gefällt es nicht: gelber Pfeil = zurück.'); await click('#dice', 1400); await click('#undo', 900); },
    async () => { await say('Für einen Song brauchen wir einen zweiten Teil. Wir wechseln zu Muster B – es startet als Kopie von A.'); await click('#patBar [data-p=B]', 800); },
    async () => { await say('In Muster B klatschen wir mehr und lassen die Kick schweigen.'); await setCell('clap', 2, true); await setCell('clap', 6, true); await setCell('kick', 0, false); await setCell('kick', 3, false); },
    async () => { await say('Jetzt die Song-Kette: Wir legen die Reihenfolge fest – A, A, B, A.'); for (const x of ['A', 'A', 'B', 'A']) await click(`#chainBar [data-add=${x}]`, 350); },
    async () => { await say('„Kette spielen“ ist an: Der laufende Takt leuchtet gelb. Aus vier Takten wird ein Song.'); if (!$('#chainOn').classList.contains('on')) await click('#chainOn', 500); else await point('#chainOn', 300); await point('#chainList', 2500); },
    async () => { await say('Tipp auf einen Spurnamen öffnet das Klang-Fenster. Für die Keys nehmen wir das Rhodes-E-Piano.'); await click('.tn[data-t=keys]', 700); await click('#kInst [data-ki=rhodes]', 1200); },
    async () => { await say('Hier könntest du auch eigene Klänge aufnehmen – Klatschen, Bellen, Beatbox – oder eine Datei laden.'); await point('#sndRec', 900); await point('#sndFile', 300); await click('#sndOk', 500); },
    async () => { await say('Im Mixer stellen wir die Lautstärken ein. Die HiHat etwas leiser …'); await tab('mix'); await drag('.fad[data-id=hat]', .5, .5, [[.5, .68]]); },
    async () => { await say('M schaltet eine Spur stumm. Bass kurz aus … und wieder an.'); await click('[data-m=bass]', 1400); await click('[data-m=bass]', 600); },
    async () => { await say('Effekte! Auf dem FX-Pad wischen: links dumpf, rechts hell, oben viel Raum.'); await tab('fx'); await drag('#pad', .95, .3, [[.25, .35], [.15, .7], [.6, .8], [.95, .4]]); },
    async () => { await say('Echo dazu – und schon klingt es nach Club.'); await click('#fxb [data-fx=echo]', 1600); },
    async () => { await say('Extra: das Spielfeld (in den Einstellungen einschaltbar). Damit spielen wir eine Melodie – die Töne passen immer zur Tonart, nichts klingt schief.'); await tab('beat'); await click('#padInst [data-pi=keys]', 300);
      for (const i of [5, 7, 8, 7, 5, 4, 5]) { const b = document.querySelectorAll('#mpads [data-m]')[i]; if (!b) continue; await moveTo(b); ripple(); const r = b.getBoundingClientRect(); pe(b, 'pointerdown', r.left + 5, r.top + 5); await sleep(260); } },
    async () => { await say('Unter „Mikro“ nimmst du Loops über Mikro oder Klinke auf: Mikro einschalten, Länge wählen, REC.'); await tab('rec'); await point('#micBtn', 600); await point('#lenSel', 500); await point('#recbtn', 700); },
    async () => { await say('Jetzt halten wir den Song fest: „Song aufnehmen“ schneidet alles mit, was du hörst.'); await click('#songBtn', 300); await say('… die Kette läuft einmal durch …'); await sleep(Math.max(2000, 4 * 4 * 60 / A.S().bpm * 1000 * D.speed)); await click('#songBtn', 900); },
    async () => { await say('Fertig! Im Archiv liegt dein Song. Mit „Teilen“ wird er zur MP3 mit EV7-Cover – für WhatsApp und Co.'); await tab('arch'); await click('#archTabs [data-a=songs]', 700); await point('#archive button[data-act=share]', 1200); },
    async () => { await say('Selten gebraucht, aber wichtig: Ein Tipp auf das EV7-Logo öffnet die Einstellungen – Klinke, Bluetooth, Latenz.'); await click('#logoBtn', 900); await point('#inSel', 900); await click('#setX', 500); },
    async () => { await say('Das war\'s! Jetzt bist du dran: eigenen Stil wählen, Beat bauen, Klänge aufnehmen. Viel Spaß mit EV7!'); hi(null); }
  ];

  /* ---------- Ablauf ---------- */
  let demoSongIds = [];
  async function run() {
    const g = D.gen;
    try {
      for (D.step = 0; D.step < STEPS.length; D.step++) {
        $('#dmStep').textContent = `Schritt ${D.step + 1}/${STEPS.length}`;
        $('#dmProg i').style.width = (D.step / STEPS.length * 100) + '%';
        await STEPS[D.step]();
        await sleep(500);
      }
      $('#dmProg i').style.width = '100%';
      if (!$('#dmOwn')) { $('#dmCtl').insertAdjacentHTML('afterbegin', '<button class="big" id="dmOwn">Selbst loslegen</button><button id="dmRe2">Demo nochmal</button>');
      $('#dmOwn').onclick = finish; $('#dmRe2').onclick = () => location.reload(); }
    } catch (e) { if (e !== 'stop') console.error(e); }
  }
  async function rewind(sec) {
    const target = Math.max(0, D.t - sec * 1000 * D.speed - 300);
    D.gen++; await tick(120);
    A.resetDemo(); A.silent(true); hi(null);
    D.t = 0; D.ff = target; if (!target) endFF();
    const p = D.paused; D.paused = false; run().then(() => {}); D.paused = p;
    if (p) { $('#dmPause').textContent = 'Weiter'; }
  }
  async function finish() {
    D.stop = true;
    const before = window.__dmBefore || new Set();
    for (const k of [...A.MEM.songs.keys()]) if (!before.has(k)) { try { await A.dbDel('songs', k); } catch (e) {} }
    location.href = location.pathname;
  }

  $('#dmGo').onclick = () => {
    window.__dmBefore = new Set([...A.MEM.songs.keys()]);
    $('#goFree').click();
    start.remove(); bar.hidden = false; cur.hidden = false;
    run();
  };
  $('#dmNo').onclick = () => { location.href = location.pathname; };
  $('#dmPause').onclick = () => { D.paused = !D.paused; $('#dmPause').textContent = D.paused ? 'Weiter' : 'Pause'; $('#dmPause').classList.toggle('on', D.paused); };
  $('#dmCtl').addEventListener('click', e => { const b = e.target.closest('[data-rw]'); if (b) rewind(+b.dataset.rw); });
  $('#dmSp').onchange = e => { D.speed = +e.target.value; };
  $('#dmRe').onclick = () => location.reload();
  $('#dmEnd').onclick = finish;
  document.addEventListener('keydown', e => { if (e.code === 'Space' && !bar.hidden) { e.preventDefault(); e.stopImmediatePropagation(); $('#dmPause').click(); } }, true);
})();
