/* ============ Inkling — State & Persistence =============== */
const Store = (() => {
  const KEY = 'inkling_projects_v1';
  let cache = null;

  function load() {
    if (cache) return cache;
    try { cache = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { cache = []; }
    return cache;
  }
  function save(list) { cache = list; localStorage.setItem(KEY, JSON.stringify(list)); }

  function all() { return load(); }
  function get(id) { return load().find(p => p.id === id) || null; }
  function upsert(project) {
    const list = load();
    project.updatedAt = Date.now();
    const i = list.findIndex(p => p.id === project.id);
    if (i >= 0) list[i] = project; else list.unshift(project);
    save(list);
    return project;
  }
  function remove(id) { save(load().filter(p => p.id !== id)); }

  function createProject({ title, idea, domainId }) {
    const now = Date.now();
    return upsert({
      id: 'p_' + now.toString(36) + Math.random().toString(36).slice(2, 7),
      title: title || 'Projet sans titre',
      idea: idea || '',
      domain: domainId || 'saas',
      answers: {}, validated: {}, specs: [], welcomeMessage: '', clientName: '',
      createdAt: now, updatedAt: now,
    });
  }

  /* Comments (local demo storage) */
  const CKEY = 'inkling_comments_v1';
  function comments(projectId) {
    try { return JSON.parse(localStorage.getItem(CKEY) || '{}')[projectId] || []; } catch { return []; }
  }
  function addComment(projectId, author, text) {
    let all = {};
    try { all = JSON.parse(localStorage.getItem(CKEY) || '{}'); } catch { all = {}; }
    const list = all[projectId] || [];
    list.push({ author, text, at: Date.now() });
    all[projectId] = list;
    localStorage.setItem(CKEY, JSON.stringify(all));
  }

  return { all, get, upsert, remove, createProject, comments, addComment };
})();
