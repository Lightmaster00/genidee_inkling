/* ============ Inkling — Views ============ */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const fmtDate = ts => new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

function shell(contentHtml, activeNav, opts = {}) {
  return `<div class="shell">
    <aside class="rail">
      <a class="brand" href="#/" style="text-decoration:none;color:inherit">
        <span class="brand-mark">I</span>
        <span><span class="brand-name">Inkling</span><div class="brand-sub">Maturation &amp; Standardisation</div></span>
      </a>
      <nav>
        <a href="#/" class="${activeNav === 'home' ? 'active' : ''}">◉&nbsp; Espace projets</a>
        <button class="nav-item ${activeNav === 'new' ? 'active' : ''}" onclick="location.hash='#/new'">＋&nbsp; Nouveau projet</button>
      </nav>
      <div class="spacer"></div>
      <div class="rail-foot">MVP — moteur de maturation local.<br/>Données stockées dans ce navigateur (localStorage).</div>
    </aside>
    <main class="main">${contentHtml}</main>
  </div>`;
}

function topbar(project, right = '') {
  const score = Engine.maturityScore(project);
  return `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:26px;flex-wrap:wrap">
    <div style="min-width:0">
      <div class="eyebrow" style="margin-bottom:8px">${esc(DOMAINS[project.domain]?.label || 'Projet')}</div>
      <h1 class="display" style="font-size:clamp(26px,3vw,36px);line-height:1.12">${esc(project.title)}</h1>
    </div>
    <div style="display:flex;align-items:center;gap:18px">
      ${right}
      <div class="ring" style="--p:${score};width:74px;height:74px" title="Score de maturité"><span class="ring-val" style="font-size:18px">${score}</span></div>
    </div>
  </div>`;
}

/* ---------- HOME ---------- */
function viewHome() {
  const projects = Store.all();
  const totalArbiter = projects.reduce((n, p) => n + Engine.challenges(p).length, 0);
  const avgScore = projects.length ? Math.round(projects.reduce((s, p) => s + Engine.maturityScore(p), 0) / projects.length) : 0;

  const rows = projects.map(p => {
    const score = Engine.maturityScore(p);
    const ch = Engine.challenges(p).length;
    const d = DOMAINS[p.domain] || DOMAINS.saas;
    return `<button class="proj-row" onclick="location.hash='#/p/${p.id}/maturation'">
      <div style="width:46px;height:46px;border-radius:12px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;font-size:20px;flex-shrink:0">${d.icon}</div>
      <div class="proj-main">
        <div class="proj-title">${esc(p.title)}</div>
        <div class="proj-meta">
          <span class="chip chip-muted">${d.label}</span>
          <span>${fmtDate(p.updatedAt)}</span>
          ${ch ? `<span class="chip chip-red">⚠ ${ch} arbitrage${ch > 1 ? 's' : ''}</span>` : `<span class="chip chip-teal">✓ cohérent</span>`}
        </div>
      </div>
      <div class="proj-score"><div class="num">${score}%</div><div class="lbl">Maturité</div></div>
    </button>`;
  }).join('');

  const content = `
    <div class="eyebrow">Plateforme de maturation &amp; standardisation</div>
    <h1 class="display">Passez d'une idée floue à un dossier<br/><em>complet, arbitré et partageable.</em></h1>
    <p class="lede">Inkling transforme une intention brute en cahier des charges structuré — pour un humain (client, prestataire, équipe) ou injecté directement dans une IA. Noyau universel + modules métiers : Logiciel / SaaS, Jeu vidéo, DIY &amp; Produit physique.</p>
    <div style="display:flex;gap:12px;margin-top:26px;flex-wrap:wrap">
      <button class="btn btn-primary" onclick="location.hash='#/new'">＋ Nouveau projet</button>
      ${projects.length ? `<a class="btn btn-ghost" href="#/p/${projects[0].id}/maturation">Reprendre le dernier dossier →</a>` : ''}
    </div>
    <div class="grid-2 mt-8" style="max-width:640px">
      <div class="card card-2" style="padding:18px 20px;display:flex;align-items:center;gap:16px"><span class="mono" style="font-size:26px;color:var(--accent)">${projects.length}</span><span class="muted" style="font-size:12.5px;line-height:1.5">projet${projects.length > 1 ? 's' : ''} actif${projects.length > 1 ? 's' : ''}</span></div>
      <div class="card card-2" style="padding:18px 20px;display:flex;align-items:center;gap:16px"><span class="mono" style="font-size:26px;color:var(--teal)">${avgScore}%</span><span class="muted" style="font-size:12.5px;line-height:1.5">maturité moyenne</span></div>
    </div>
    ${totalArbiter ? `<div class="challenge mt-6" style="max-width:640px"><span class="c-icon">⚠</span><div><h4>${totalArbiter} arbitrage${totalArbiter > 1 ? 's' : ''} en attente</h4><p>Des incohérences ont été détectées dans vos projets. Ouvrez-les pour les trancher avant de partager.</p></div></div>` : ''}
    <div class="divider"></div>
    <h2 class="section-title" style="margin-bottom:16px">Espace projets</h2>
    ${projects.length ? rows : `<div class="empty-state"><div class="big">Aucun projet pour l'instant</div>Décrivez votre idée en quelques phrases — le moteur de maturation prendra le relais.<br/><button class="btn btn-primary mt-6" onclick="location.hash='#/new'">Créer mon premier projet →</button></div>`}
  `;
  return shell(content, 'home');
}

/* ---------- NEW PROJECT ---------- */
function viewNew() {
  const content = `
    <div class="eyebrow">Phase 1 — Initialisation</div>
    <h1 class="display" style="font-size:clamp(28px,3.4vw,42px)">Décrivez votre idée<br/>en quelques phrases.</h1>
    <p class="lede">Saisie libre ou import d'un brief brut — l'IA détecte le domaine et initialise l'arbre de maturation. Vous pourrez tout corriger ensuite.</p>
    <div class="card mt-8" style="max-width:760px">
      <div class="field">
        <label class="f-label" for="idea">Votre idée / brief brut *</label>
        <textarea id="idea" rows="6" placeholder="Ex : Je veux créer un jeu indépendant de gestion d'un aquarium en temps réel, avec des mécaniques de maintenance et une progression par espèces…" oninput="App.previewDomain(this.value)"></textarea>
        <div class="hint">Plus c'est riche, mieux c'est — l'IA s'appuiera dessus pour détecter le domaine et poser les bonnes questions.</div>
      </div>
      <div class="field">
        <label class="f-label" for="title">Titre du projet (optionnel)</label>
        <input type="text" id="title" placeholder="Ex : Aquarium Manager — MVP" />
      </div>
      <div class="field">
        <label class="f-label" for="domain">Domaine détecté</label>
        <select id="domain" onchange="App.previewDomain(document.getElementById('idea').value, true)">
          <option value="saas">Application / SaaS</option>
          <option value="game">Jeu vidéo</option>
          <option value="diy">DIY / Produit physique</option>
        </select>
        <div class="hint" id="domain-hint">Détection automatique à partir de votre texte — vous pouvez corriger.</div>
      </div>
      <button class="btn btn-primary" onclick="App.createProject()">Lancer la maturation →</button>
    </div>`;
  return shell(content, 'new');
}

/* ---------- MATURATION WIZARD ---------- */
function viewMaturation(project) {
  const pillars = Engine.getPillars(project.domain);
  const ui = AppState.wizard[project.id] || { pillarIdx: 0, qIdx: 0 };
  if (ui.pillarIdx >= pillars.length) ui.pillarIdx = pillars.length - 1;
  const pillar = pillars[ui.pillarIdx];
  const questions = pillar.questions;
  ui.qIdx = Math.min(Math.max(0, ui.qIdx), Math.max(0, questions.length - 1));
  AppState.wizard[project.id] = ui;
  const visible = questions.slice(ui.qIdx, ui.qIdx + 2); // 1–3 à la fois (max 2 ici)
  const challenges = Engine.challenges(project);
  const { answered, total } = Engine.answeredCount(project);

  const stepperHtml = pillars.map((p, i) => {
    const prog = Engine.pillarProgress(project, p.id);
    const cls = i === ui.pillarIdx ? 'current' : (prog.pct === 100 ? 'done' : '');
    return `<button class="step ${cls}" onclick="App.jumpToPillar('${project.id}', ${i})">
      <div class="step-num">${p.num} · ${prog.answered}/${prog.total}</div>
      <div class="step-name">${esc(p.name)}</div>
    </button>`;
  }).join('');

  const challengeHtml = challenges.length ? `<div style="margin-bottom:18px">${challenges.map(c => `
    <div class="challenge"><span class="c-icon">⚠</span><div><h4>Challenge IA — ${esc(c.title)}</h4><p>${esc(c.message)}</p></div></div>`).join('')}</div>` : '';

  const qHtml = visible.map(q => {
    const v = project.answers[q.id] ?? '';
    let input = '';
    if (q.type === 'select') {
      input = `<select data-q="${q.id}" onchange="App.saveAnswer(this)"><option value="">— Choisir —</option>${q.options.map(o => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    } else if (q.type === 'number') {
      input = `<input type="number" data-q="${q.id}" value="${esc(v)}" placeholder="${esc(q.placeholder || '')}" onchange="App.saveAnswer(this)" />`;
    } else if (q.type === 'textarea') {
      input = `<textarea data-q="${q.id}" rows="3" placeholder="${esc(q.placeholder || '')}" onchange="App.saveAnswer(this)">${esc(v)}</textarea>`;
    } else {
      input = `<input type="text" data-q="${q.id}" value="${esc(v)}" placeholder="${esc(q.placeholder || '')}" onchange="App.saveAnswer(this)" />`;
    }
    return `<div class="q-card">
      <div class="q-title">${esc(q.label)}</div>
      ${q.sub ? `<div class="q-sub">${esc(q.sub)}</div>` : ''}
      ${input}
    </div>`;
  }).join('');

  const isLastPillar = ui.pillarIdx === pillars.length - 1;
  const allAnsweredInPillar = questions.every(q => String(project.answers[q.id] ?? '').trim() !== '');

  const content = `
    ${topbar(project, `<span class="muted mono" style="font-size:11px">${answered}/${total} réponses · autosave ✓</span>`)}
    <div class="stepper">${stepperHtml}</div>
    ${challengeHtml}
    <div class="ai-note"><span style="font-size:18px;line-height:1.4">✦</span><p><span class="a-tag">Sparring partner IA</span>L'IA ne valide pas passivement : elle challenge vos angles morts et détecte les incohérences en temps réel. Répondez honnêtement — c'est ce qui rend le dossier exploitable.</p></div>
    ${qHtml}
    <div style="display:flex;gap:12px;align-items:center;margin-top:6px;flex-wrap:wrap">
      ${ui.qIdx > 0 ? `<button class="btn btn-ghost" onclick="App.prevQuestions('${project.id}')">← Précédent</button>` : ''}
      <div style="flex:1"></div>
      ${ui.qIdx + visible.length < questions.length ? `<button class="btn btn-ghost" onclick="App.nextQuestions('${project.id}')">Question suivante →</button>` : ''}
      <button class="btn ${isLastPillar && allAnsweredInPillar ? 'btn-teal' : 'btn-primary'}" onclick="App.validatePillar('${project.id}')">${isLastPillar ? (allAnsweredInPillar ? 'Générer les spécifications →' : 'Valider & terminer la maturation ✓') : 'Valider ce palier et continuer →'}</button>
    </div>`;
  return shell(content, 'home');
}

/* ---------- SPECS VIEW ---------- */
function viewSpecs(project) {
  if (!project.specs || !project.specs.length) { project = Store.upsert({ ...project, specs: Engine.genSpecs(project) }); }
  const blocks = project.specs;
  const arbiterCount = blocks.filter(b => b.status === 'arbiter').length + Engine.challenges(project).length;

  const blockHtml = blocks.map((b, i) => {
    const st = STATUS[b.status] || STATUS.ai;
    return `<div class="spec-block" style="animation-delay:${i * 60}ms">
      <div class="spec-head">
        <div><div class="spec-title">${esc(b.title)}</div><div style="margin-top:8px;display:flex;gap:8px;align-items:center"><span class="status-tag ${st.cls}">${st.tag}</span></div></div>
      </div>
      <textarea class="spec-body" data-block="${b.id}" rows="7" onchange="App.saveSpecContent('${project.id}','${b.id}',this.value)">${esc(b.content)}</textarea>
      <div class="spec-actions no-print">
        <button class="btn btn-teal btn-sm" onclick="App.setSpecStatus('${project.id}','${b.id}','validated')">✓ Valider</button>
        <button class="btn btn-red btn-sm" onclick="App.setSpecStatus('${project.id}','${b.id}','arbiter')">⚠ À arbitrer</button>
        <button class="btn btn-ghost btn-sm" onclick="App.setSpecStatus('${project.id}','${b.id}','ai')">↺ Remettre en IA</button>
      </div>
    </div>`;
  }).join('');

  const content = `
    ${topbar(project, `<a class="btn btn-ghost btn-sm" href="#/p/${project.id}/maturation">← Retour maturation</a>`)}
    <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;margin-bottom:18px;flex-wrap:wrap">
      <p class="muted" style="font-size:13.5px;max-width:56ch">Spécifications générées automatiquement à partir des réponses validées. Modifiez chaque bloc, puis marquez-le comme <strong style="color:var(--teal)">Validé humain</strong> ou envoyez-le en <strong style="color:var(--red)">arbitrage</strong>.</p>
      <button class="btn btn-ghost btn-sm" onclick="App.regenerateSpecs('${project.id}')" title="Régénérer écrase les blocs édités">↺ Régénérer</button>
    </div>
    ${arbiterCount ? `<div class="challenge" style="margin-bottom:18px"><span class="c-icon">⚠</span><div><h4>${arbiterCount} point${arbiterCount > 1 ? 's' : ''} à arbitrer</h4><p>Des blocs ou des incohérences détectées restent en attente de validation humaine.</p></div></div>` : `<div class="ai-note" style="margin-bottom:18px"><span style="font-size:16px;line-height:1.4">✦</span><p><span class="a-tag">Prêt à partager</span>Aucun arbitrage en attente — le dossier est cohérent et prêt pour l'export ou le partage.</p></div>`}
    ${blockHtml}
    <div style="text-align:center;margin-top:10px"><a class="btn btn-primary" href="#/p/${project.id}/export">Passer à l'export &amp; au partage →</a></div>`;
  return shell(content, 'home');
}

/* ---------- EXPORT VIEW ---------- */
function viewExport(project) {
  const md = Engine.toMarkdown(project);
  const json = Engine.toJSON(project);
  const payload = encodeSharePayload(project);
  const shareUrl = `${location.href.split('#')[0]}#/share/${payload}`;

  const printDoc = buildPrintDocument(project, md);

  const content = `
    <div class="screen-only">
    ${topbar(project, `<a class="btn btn-ghost btn-sm" href="#/p/${project.id}/specs">← Retour spécifications</a>`)}
      <h2 class="section-title" style="margin-bottom:6px">Partage &amp; Exports</h2>
      <p class="muted" style="font-size:13.5px;max-width:60ch;margin-bottom:22px">Le même schéma de données alimente la vue humaine, le PDF et l'export IA — aucune divergence possible.</p>
      <div class="grid-2" style="gap:16px">
        <div class="export-card">
          <div class="export-icon">↓</div>
          <h3>Markdown IA-Ready</h3>
          <p>Document normalisé avec marqueurs de provenance [VALIDÉ HUMAIN] / [COMPLÉTÉ IA] / [À ARBITRER] — conçu pour être ingéré par un agent de code (Cursor, Claude Code…).</p>
          <button class="btn btn-primary btn-sm" onclick="App.download('${project.id}','md')">Télécharger .md</button>
        </div>
        <div class="export-card">
          <div class="export-icon" style="background:var(--teal-soft);color:var(--teal)">{ }</div>
          <h3>JSON Schema</h3>
          <p>Export structuré complet (schema inkling/v1) : réponses, statuts de validation et blocs de spécifications — pour pipelines CI ou agents.</p>
          <button class="btn btn-teal btn-sm" onclick="App.download('${project.id}','json')">Télécharger .json</button>
        </div>
        <div class="export-card">
          <div class="export-icon" style="background:rgba(143,180,217,.12);color:var(--blue)">⎙</div>
          <h3>PDF / Document classique</h3>
          <p>Document imprimable propre pour contractualisation ou archivage — via la boîte d'impression du navigateur (enregistrer en PDF).</p>
          <button class="btn btn-ghost btn-sm" onclick="window.print()">Imprimer / Enregistrer en PDF</button>
        </div>
        <div class="export-card" style="border-color:rgba(232,176,75,.35)">
          <div class="export-icon">↗</div>
          <h3>Lien de partage interactif</h3>
          <p>Page publique en lecture seule avec commentaires — idéal pour envoyer un cadrage à un client ou prestataire.</p>
          <button class="btn btn-primary btn-sm" onclick="App.copyShareLink('${project.id}')">Copier le lien de partage</button>
        </div>
      </div>

      <div class="card mt-6 no-print" style="max-width:760px">
        <h3 class="section-title" style="font-size:18px;margin-bottom:14px">Lien de cadrage personnalisé (PME)</h3>
        <div class="grid-2" style="gap:12px">
          <div class="field" style="margin-bottom:0"><label class="f-label">Nom du prestataire / agence</label><input type="text" id="clientName" value="${esc(project.clientName || '')}" placeholder="Ex : Studio Lumen" onchange="App.saveShareMeta('${project.id}','clientName',this.value)" /></div>
          <div class="field" style="margin-bottom:0"><label class="f-label">Message d'accueil</label><input type="text" id="welcomeMsg" value="${esc(project.welcomeMessage || '')}" placeholder="Ex : Cadrez votre projet avec nous — 20 minutes suffisent" onchange="App.saveShareMeta('${project.id}','welcomeMessage',this.value)" /></div>
        </div>
        <div class="hint mt-4" style="word-break:break-all;font-family:var(--font-mono);font-size:11px">${esc(shareUrl)}</div>
      </div>
    </div>
    ${printDoc}`;
  return shell(content, 'home');
}

function buildPrintDocument(project, md) {
  const d = DOMAINS[project.domain] || DOMAINS.saas;
  const score = Engine.maturityScore(project);
  const sections = (project.specs || []).map(b => `
    <section><h2>${esc(b.title)}</h2><p class="tagline">${STATUS[b.status]?.tag || ''}</p><div class="body">${mdToHtml(b.content)}</div></section>`).join('');
  const ch = Engine.challenges(project);
  return `<div class="print-doc" aria-hidden="true">
    <header style="border-bottom:3px solid #111;padding-bottom:18px;margin-bottom:26px">
      <div style="font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#8a6d2f">Inkling — Dossier de maturation</div>
      <h1 style="font-family:Georgia,serif;font-size:34px;line-height:1.15;margin:12px 0 10px;color:#111">${esc(project.title)}</h1>
      <div style="font-size:13px;color:#555">${d.label} · Score de maturité ${score}/100 · Généré le ${fmtDate(project.updatedAt)}</div>
    </header>
    ${sections}
    ${ch.length ? `<section><h2>Arbitrages en attente [À ARBITRER]</h2><ul style="padding-left:20px;color:#333;font-size:13px;line-height:1.7">${ch.map(c => `<li><strong>${esc(c.title)}</strong> — ${esc(c.message)}</li>`).join('')}</ul></section>` : ''}
    <footer style="margin-top:34px;padding-top:14px;border-top:1px solid #ccc;font-size:11px;color:#777">Document généré par Inkling — plateforme de maturation &amp; standardisation de projets. Statuts : [VALIDÉ HUMAIN] / [COMPLÉTÉ IA] / [À ARBITRER].</footer>
  </div>`;
}

function mdToHtml(md) {
  return esc(md)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .split(/\n{2,}/).map(p => `<p style="margin:0 0 12px;font-size:13.5px;line-height:1.75">${p.replace(/\n/g, '<br/>')}</p>`).join('');
}

/* ---------- SHARE PAGE (public) ---------- */
function viewShare(payloadStr) {
  let project = null;
  try { project = JSON.parse(decodeURIComponent(escape(atob(payloadStr.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { /* invalid */ }
  if (!project || !project.title) {
    return `<div class="share-wrap"><div class="empty-state" style="margin-top:80px"><div class="big">Lien invalide ou expiré</div>Ce lien de partage ne contient pas un dossier lisible.</div></div>`;
  }
  const d = DOMAINS[project.domain] || DOMAINS.saas;
  const score = Engine.maturityScore(project);
  const ch = Engine.challenges(project);
  const comments = Store.comments(project.id);
  const welcome = project.welcomeMessage ? `<div class="ai-note" style="margin:0 0 26px"><span style="font-size:18px">✦</span><p>${project.clientName ? `<strong style="color:var(--accent)">${esc(project.clientName)}</strong> — ` : ''}${esc(project.welcomeMessage)}</p></div>` : (project.clientName ? `<div class="ai-note" style="margin:0 0 26px"><span style="font-size:18px">✦</span><p>Cadrez votre projet avec <strong style="color:var(--accent)">${esc(project.clientName)}</strong> — 20 minutes suffisent.</p></div>` : '');

  const sections = (project.specs || []).map(b => {
    const st = STATUS[b.status] || STATUS.ai;
    return `<section class="share-section">
      <h2>${esc(b.title)} <span class="status-tag ${st.cls}" style="margin-left:auto">${st.tag}</span></h2>
      <div style="color:#cfc9bd;font-size:14px;line-height:1.75">${mdToHtml(b.content)}</div>
    </section>`;
  }).join('');

  const commentHtml = comments.map(c => `<div class="comment-item"><span class="avatar">${esc(initials(c.author))}</span><div style="flex:1"><div class="comment-meta">${esc(c.author)} · ${fmtDate(c.at)}</div><p style="color:#d8d2c6;font-size:13.5px;line-height:1.55">${esc(c.text)}</p></div></div>`).join('') || `<p class="faint" style="font-size:12.5px;padding:6px 0">Aucun commentaire pour l'instant — soyez le premier à réagir.</p>`;

  return `<div class="share-wrap">
    <header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:34px">
      <span class="brand-name" style="font-size:18px">Inkling</span>
      <span class="chip chip-muted">${d.label} · ${score}% maturité</span>
    </header>
    <div class="share-hero">
      <div class="eyebrow" style="margin-bottom:10px">Dossier de cadrage — ${esc(d.label)}</div>
      <h1 class="share-title">${esc(project.title)}</h1>
      ${welcome}
      <p style="color:var(--muted);font-size:13px;line-height:1.6;max-width:60ch">${esc(project.idea || '')}</p>
    </div>
    ${sections}
    ${ch.length ? `<section class="share-section"><h2 style="color:var(--red)">Arbitrages en attente [À ARBITRER]</h2><ul>${ch.map(c => `<li><strong>${esc(c.title)}</strong> — ${esc(c.message)}</li>`).join('')}</ul></section>` : ''}
    <div class="comment-box no-print">
      <h3 style="font-family:var(--font-display);font-size:18px;margin-bottom:12px">Commentaires &amp; validation</h3>
      ${commentHtml}
      <form onsubmit="App.addShareComment(event,'${project.id}')" style="display:flex;gap:10px;margin-top:14px">
        <input type="text" name="author" placeholder="Votre nom" required style="max-width:180px" />
        <input type="text" name="text" placeholder="Demander une précision, valider une section…" required style="flex:1" />
        <button class="btn btn-primary btn-sm" type="submit">Envoyer</button>
      </form>
      <p class="faint" style="font-size:11px;margin-top:10px">Commentaires enregistrés sur cet appareil — démonstration locale.</p>
    </div>
    <footer style="text-align:center;padding:34px 0 6px;color:var(--faint);font-size:11.5px;letter-spacing:.08em;text-transform:uppercase">Généré par Inkling — maturation &amp; standardisation de projets</footer>
  </div>`;
}

function initials(name) { return String(name || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase(); }

/* ---------- Share payload encoding ---------- */
function encodeSharePayload(project) {
  const data = JSON.stringify({ ...project, specs: project.specs || [] });
  return btoa(unescape(encodeURIComponent(data))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
