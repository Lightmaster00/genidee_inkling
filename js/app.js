/* ============ Inkling — Router & Actions ============ */
const AppState = { currentId: null, lastSharePayload: null, wizard: {} };
let toastTimer = null;

function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function render() {
  const hash = location.hash || '#/';
  const app = document.getElementById('app');
  let html;
  if (hash === '#/' || hash === '') { AppState.currentId = null; html = viewHome(); }
  else if (hash === '#/new') { AppState.currentId = null; html = viewNew(); }
  else if (hash.startsWith('#/p/')) {
    const parts = hash.replace('#/p/', '').split('/');
    const id = parts[0], tab = parts[1] || 'maturation';
    const project = Store.get(id);
    if (!project) { toast('Projet introuvable — retour à l’espace projets'); location.hash = '#/'; return; }
    AppState.currentId = id;
    if (tab === 'specs') html = viewSpecs(project);
    else if (tab === 'export') html = viewExport(project);
    else html = viewMaturation(project);
  }
  else if (hash.startsWith('#/share/')) {
    const payload = hash.replace('#/share/', '');
    AppState.lastSharePayload = payload;
    html = viewShare(payload);
  }
  else { location.hash = '#/'; return; }
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

const App = {
  previewDomain(text, manual = false) {
    const sel = document.getElementById('domain');
    const hint = document.getElementById('domain-hint');
    if (!sel || !hint) return;
    if (manual) { hint.textContent = 'Domaine choisi manuellement — vous pouvez le modifier à tout moment.'; return; }
    const detected = Engine.detectDomain(text || '');
    if (detected) { sel.value = detected.id; hint.innerHTML = `Détecté : <strong style="color:var(--accent)">${esc(detected.label)}</strong> — ${esc(detected.tagline)}`; }
    else { hint.textContent = 'Aucun domaine reconnu — choisissez manuellement ci-dessous.'; }
  },

  createProject() {
    const idea = document.getElementById('idea')?.value.trim() || '';
    if (!idea) { toast('Décrivez votre idée d’abord — quelques phrases suffisent.'); return; }
    const title = document.getElementById('title')?.value.trim() || '';
    const domain = document.getElementById('domain')?.value || 'saas';
    const project = Store.createProject({ title: title || idea.slice(0, 60) + (idea.length > 60 ? '…' : ''), idea, domainId: domain });
    AppState.wizard[project.id] = { pillarIdx: 0, qIdx: 0 };
    location.hash = `#/p/${project.id}/maturation`;
    toast('Projet créé — bienvenue dans la maturation ✦');
  },

  saveAnswer(el) {
    const id = AppState.currentId; if (!id) return;
    const project = Store.get(id); if (!project) return;
    project.answers[el.dataset.q] = el.value;
    // unvalidated answers lose their validated flag when edited
    delete project.validated[el.dataset.q];
    Store.upsert(project);
    render();
  },

  jumpToPillar(id, idx) { AppState.wizard[id] = { pillarIdx: idx, qIdx: 0 }; render(); },

  nextQuestions(id) { const w = AppState.wizard[id] || { pillarIdx: 0, qIdx: 0 }; w.qIdx += 2; AppState.wizard[id] = w; render(); },
  prevQuestions(id) { const w = AppState.wizard[id] || { pillarIdx: 0, qIdx: 0 }; w.qIdx = Math.max(0, w.qIdx - 2); AppState.wizard[id] = w; render(); },

  validatePillar(id) {
    const project = Store.get(id); if (!project) return;
    const w = AppState.wizard[id] || { pillarIdx: 0, qIdx: 0 };
    const pillars = Engine.getPillars(project.domain);
    const pillar = pillars[w.pillarIdx];
    for (const q of pillar.questions) if (String(project.answers[q.id] ?? '').trim() !== '') project.validated[q.id] = true;
    Store.upsert(project);
    // walk through remaining unanswered questions in this pillar first
    const firstUnanswered = pillar.questions.findIndex(q => String(project.answers[q.id] ?? '').trim() === '');
    if (firstUnanswered !== -1) {
      AppState.wizard[id] = { pillarIdx: w.pillarIdx, qIdx: Math.min(firstUnanswered, Math.max(0, pillar.questions.length - 1)) };
      render();
      toast('Il reste des questions dans ce palier — répondez-y d’abord ✓');
      return;
    }
    const isLast = w.pillarIdx === pillars.length - 1;
    if (isLast) { location.hash = `#/p/${id}/specs`; return; }
    AppState.wizard[id] = { pillarIdx: w.pillarIdx + 1, qIdx: 0 };
    render();
    toast('Palier validé — passage au palier suivant ✓');
  },

  saveSpecContent(id, blockId, value) {
    const project = Store.get(id); if (!project) return;
    const b = (project.specs || []).find(b => b.id === blockId);
    if (b) { b.content = value; Store.upsert(project); toast('Bloc enregistré ✓'); }
  },

  setSpecStatus(id, blockId, status) {
    const project = Store.get(id); if (!project) return;
    const b = (project.specs || []).find(b => b.id === blockId);
    if (b) { b.status = status; Store.upsert(project); render(); }
  },

  regenerateSpecs(id) {
    const project = Store.get(id); if (!project) return;
    if (!confirm('Régénérer écrase les blocs édités et réinitialise leurs statuts à [COMPLÉTÉ IA]. Continuer ?')) return;
    project.specs = Engine.genSpecs(project);
    Store.upsert(project); render(); toast('Spécifications régénérées depuis les réponses ✓');
  },

  saveShareMeta(id, field, value) {
    const project = Store.get(id); if (!project) return;
    project[field] = value; Store.upsert(project); render(); toast('Paramètres de partage enregistrés ✓');
  },

  download(id, kind) {
    const project = Store.get(id); if (!project) return;
    const content = kind === 'md' ? Engine.toMarkdown(project) : Engine.toJSON(project);
    const ext = kind === 'md' ? 'md' : 'json';
    const slug = project.title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'projet';
    const blob = new Blob([content], { type: kind === 'md' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${slug}.${ext}`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(kind === 'md' ? 'Markdown IA-Ready téléchargé ✓' : 'JSON exporté ✓');
  },

  copyShareLink(id) {
    const project = Store.get(id); if (!project) return;
    const payload = encodeSharePayload(project);
    const url = `${location.href.split('#')[0]}#/share/${payload}`;
    const done = () => toast('Lien de partage copié dans le presse-papiers ✓');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => fallbackCopy(url, done));
    } else fallbackCopy(url, done);
  },

  addShareComment(event, projectId) {
    event.preventDefault();
    const form = event.target;
    const author = form.author.value.trim(), text = form.text.value.trim();
    if (!author || !text) return;
    Store.addComment(projectId, author, text);
    render(); toast('Commentaire envoyé ✓');
  },
};
window.App = App;

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); done(); } catch (e) { toast('Copie impossible — copiez le lien manuellement'); }
  document.body.removeChild(ta);
}

window.addEventListener('hashchange', render);
document.addEventListener('DOMContentLoaded', render);
if (document.readyState !== 'loading') render();
