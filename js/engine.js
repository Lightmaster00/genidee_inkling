/* ============ Inkling — Engine (detection, challenges, maturity, generation) ============ */
const Engine = (() => {

  function detectDomain(text) {
    const t = ' ' + text.toLowerCase() + ' ';
    let best = null, bestScore = 0;
    for (const d of Object.values(DOMAINS)) {
      let score = 0;
      for (const kw of d.keywords) if (t.includes(kw)) score += kw.length > 6 ? 2 : 1;
      if (score > bestScore) { bestScore = score; best = d; }
    }
    return best || null; // null → fallback generic
  }

  function getPillars(domainId) {
    const domain = DOMAINS[domainId] || DOMAINS.saas;
    return PILLARS.map(p => p.id === 'structure' ? { ...p, questions: domain.structureQuestions } : p);
  }

  function getAllQuestions(project) {
    const out = [];
    for (const p of getPillars(project.domain)) for (const q of p.questions) out.push({ ...q, pillar: p.id, pillarName: p.name });
    return out;
  }

  function answeredCount(project) {
    const all = getAllQuestions(project);
    let n = 0;
    for (const q of all) {
      const v = project.answers[q.id];
      if (v !== undefined && String(v).trim() !== '') n++;
    }
    return { answered: n, total: all.length };
  }

  function pillarProgress(project, pillarId) {
    const p = getPillars(project.domain).find(p => p.id === pillarId);
    if (!p) return { answered: 0, total: 0, pct: 0 };
    let n = 0;
    for (const q of p.questions) { const v = project.answers[q.id]; if (v !== undefined && String(v).trim() !== '') n++; }
    return { answered: n, total: p.questions.length, pct: Math.round(100 * n / p.questions.length) };
  }

  function maturityScore(project) {
    const all = getAllQuestions(project);
    if (!all.length) return 0;
    let pts = 0;
    for (const q of all) {
      const v = project.answers[q.id];
      if (v === undefined || String(v).trim() === '') continue;
      // validated answers count double weight vs plain filled
      pts += (project.validated && project.validated[q.id]) ? 2 : 1;
    }
    const max = all.length * 2;
    return Math.round(100 * pts / max);
  }

  /* ---- Challenge engine: inconsistency detection ---- */
  function challenges(project) {
    const a = project.answers, out = [];
    const budget = parseFloat(a.q_budget) || null;
    const delai = a.q_delai || '';
    const ambition = a.q_ambition || '';
    const risque = a.q_niveau_risque || '';
    const textBlob = Object.values(a).filter(v => typeof v === 'string').join(' ').toLowerCase();

    if (budget && budget < 3000 && delai === 'Moins d’un mois') {
      out.push({ severity: 'high', title: 'Délai très court × budget faible', message: `Un délai « ${delai} » avec un budget de ~${budget} € est rarement tenable sans arbitrage : réduisez le périmètre (MVP) ou allongez le calendrier.` });
    }
    if (ambition === 'Ambitieux multi-plateformes' && budget && budget < 8000) {
      out.push({ severity: 'high', title: 'Ambition × budget incohérents', message: `« ${ambition} » avec ~${budget} € : souhaitez-vous passer en mono-plateforme ou réduire le périmètre ?` });
    }
    if (delai === 'Moins d’un mois' && ambition === 'Produit complet v1') {
      out.push({ severity: 'medium', title: 'Délai vs complexité', message: `Un « ${delai} » pour un produit complet : le périmètre risque de s'étirer. Proposez-vous une version réduite (MVP) puis des itérations ?` });
    }
    if (risque === 'Élevé' && !a.q_risques) {
      out.push({ severity: 'medium', title: 'Risque élevé non documenté', message: `Vous avez déclaré un risque « Élevé » sans décrire les zones d'incertitude. Quels sont les points de rupture potentiels ?` });
    }
    if (/multijoueur|temps réel|realtime|live/i.test(textBlob) && budget && budget < 5000) {
      out.push({ severity: 'high', title: 'Multijoueur temps réel × budget minimal', message: `Vous visez du multijoueur / temps réel avec un budget de ~${budget} € : souhaitez-vous passer en asynchrone ou réduire le périmètre ?` });
    }
    if (project.domain === 'diy' && !a.q_outils) {
      out.push({ severity: 'medium', title: 'Matériel non documenté', message: `Aucun matériel/outil mentionné : la faisabilité physique dépend de ce qui est disponible. Listez les équipements ou prévoyez un budget d'achat.` });
    }
    if (project.domain === 'game' && /multijoueur|temps réel/i.test(textBlob) && !a.q_progression) {
      out.push({ severity: 'low', title: 'Progression non définie', message: `Un jeu multijoueur sans progression claire risque de décevoir : comment les joueurs monteront-ils en puissance ?` });
    }
    if (!a.q_nonobjectifs && a.q_objectif) {
      out.push({ severity: 'low', title: 'Non-objectifs manquants', message: `Aucun non-objectif défini : le périmètre risque de dériver. Qu'est-ce que ce projet n'est PAS ?` });
    }
    return out;
  }

  /* ---- Spec generation (rule-based "IA") ---- */
  function genSpecs(project) {
    const a = project.answers, d = DOMAINS[project.domain] || DOMAINS.saas;
    const blocks = [];
    const val = id => (a[id] !== undefined && String(a[id]).trim() !== '' ? String(a[id]).trim() : null);

    blocks.push({
      id: 'intention', title: 'Intention & Thèse', status: 'ai',
      content: [
        `**Objectif** — ${val('q_objectif') || 'À compléter'}`,
        ``,
        `**Problème résolu / émotion recherchée** — ${val('q_probleme') || 'À compléter'}`,
        ``,
        `**Cible principale** — ${val('q_cible') || 'À compléter'}`,
        ``,
        `**Non-objectifs** — ${val('q_nonobjectifs') || 'Aucun non-objectif défini (à arbitrer)'}`,
      ].join('\n'),
    });

    blocks.push({
      id: 'contraintes', title: 'Contraintes Dures', status: 'ai',
      content: [
        `**Budget estimé** — ${val('q_budget') ? val('q_budget') + ' €' : 'Non défini (à arbitrer)'}`,
        `**Délai visé** — ${val('q_delai') || 'Non défini'}`,
        `**Ambition du périmètre** — ${val('q_ambition') || 'Non définie'}`,
        ``,
        `**Compétences disponibles** — ${val('q_competences') || 'À compléter'}`,
        ``,
        `**Matériel / outils / stack** — ${val('q_outils') || 'À compléter'}`,
      ].join('\n'),
    });

    const structureLines = [];
    for (const q of getPillars(project.domain).find(p => p.id === 'structure').questions) {
      structureLines.push(`**${q.label}**\n${val(q.id) || 'À compléter'}`);
    }
    blocks.push({ id: 'structure', title: `Architecture & Dynamique Centrale — ${d.label}`, status: 'ai', content: structureLines.join('\n\n') });

    blocks.push({
      id: 'risques', title: 'Invariants & Risques', status: 'ai',
      content: [
        `**Règles non négociables** — ${val('q_invariants') || 'À compléter'}`,
        ``,
        `**Zones d'incertitude / points de rupture** — ${val('q_risques') || 'Non documentés (à arbitrer)'}`,
        ``,
        `**Niveau de risque perçu** — ${val('q_niveau_risque') || 'Non évalué'}`,
      ].join('\n'),
    });

    blocks.push({
      id: 'succes', title: 'Critères de Réussite', status: 'ai',
      content: [
        `**Livrables attendus** — ${val('q_livrables') || 'À compléter'}`,
        ``,
        `**Indicateurs de validation (« fini »)** — ${val('q_indicateurs') || 'À compléter'}`,
      ].join('\n'),
    });

    // Domain-specific extra block
    if (project.domain === 'saas') {
      blocks.push({ id: 'userstories', title: 'User Stories (esquisse IA)', status: 'ai', content: saasStories(a) });
    } else if (project.domain === 'game') {
      blocks.push({ id: 'gdd', title: 'Game Design — esquisse IA', status: 'ai', content: gameDesign(a) });
    } else if (project.domain === 'diy') {
      blocks.push({ id: 'bom', title: 'Nomenclature & Spécifications techniques', status: 'ai', content: diySpecs(a) });
    }
    return blocks;
  }

  function saasStories(a) {
    const obj = (a.q_objectif || '').trim() || 'le projet';
    const cible = (a.q_cible || '').trim() || 'l’utilisateur principal';
    return [
      `En tant que **${cible}**, je veux pouvoir ${obj ? obj.charAt(0).toLowerCase() + obj.slice(1) : 'utiliser l’outil'} pour atteindre mon objectif sans friction.`,
      ``,
      `- En tant que **${cible}**, je veux voir une vue d'ensemble claire de mes projets en un coup d'œil.`,
      `- En tant que **${cible}**, je veux exporter mon travail (Markdown / JSON) pour le partager avec des tiers.`,
      `- En tant que **${cible}**, je veux recevoir une alerte quand un arbitrage critique est nécessaire.`,
      ``,
      `> *Esquisse générée par l'IA — à valider et enrichir avant contractualisation.*`,
    ].join('\n');
  }

  function gameDesign(a) {
    return [
      `**Prémisse** — ${a.q_probleme || 'À compléter'}`,
      ``,
      `**Core loop** — ${a.q_coreloop || 'À compléter'}`,
      ``,
      `**Mécanique centrale** — ${a.q_mecanique || 'À compléter'}`,
      ``,
      `**Progression** — ${a.q_progression || 'À compléter'}`,
      ``,
      `> *Esquisse générée par l'IA — à valider et enrichir avant production.*`,
    ].join('\n');
  }

  function diySpecs(a) {
    return [
      `**Fonction physique** — ${a.q_fonction || 'À compléter'}`,
      ``,
      `**Contraintes mécaniques / électroniques** — ${a.q_contraintes || 'À compléter'}`,
      ``,
      `**Nomenclature (BOM) — esquisse IA :**`,
      ...(String(a.q_bom || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean).slice(0, 12).map(s => `- ${s}`)),
      ...(String(a.q_bom || '').trim() ? [] : ['- À compléter avec la liste des composants']),
      ``,
      `> *Esquisse générée par l'IA — à valider et enrichir avant fabrication.*`,
    ].join('\n');
  }

  /* ---- Markdown export (normalised, IA-ready) ---- */
  function toMarkdown(project) {
    const d = DOMAINS[project.domain] || DOMAINS.saas;
    const score = maturityScore(project);
    const lines = [
      `# ${project.title}`,
      ``,
      `> **${d.label}** — dossier de maturation généré par Inkling · Score de maturité : ${score}/100`,
      `> Généré le ${new Date(project.updatedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} · Statuts de provenance : [VALIDÉ HUMAIN] / [COMPLÉTÉ IA] / [À ARBITRER]`,
      ``,
      `## Intention & Thèse`,
      ...specBlockLines(project, 'intention'),
      ``,
      `## Contraintes Dures`,
      ...specBlockLines(project, 'contraintes'),
      ``,
      `## Architecture & Dynamique Centrale (${d.label})`,
      ...specBlockLines(project, 'structure'),
      ``,
      `## Invariants & Risques`,
      ...specBlockLines(project, 'risques'),
      ``,
      `## Critères de Réussite`,
      ...specBlockLines(project, 'succes'),
    ];
    for (const b of project.specs || []) {
      if (['intention','contraintes','structure','risques','succes'].includes(b.id)) continue;
      lines.push('', `## ${b.title}`, b.content || 'À compléter');
    }
    const ch = challenges(project);
    if (ch.length) {
      lines.push('', '## Arbitrages en attente [À ARBITRER]');
      for (const c of ch) lines.push(`- **${c.title}** — ${c.message}`);
    }
    return lines.join('\n');
  }

  function specBlockLines(project, id) {
    const b = (project.specs || []).find(b => b.id === id);
    if (!b) return ['À compléter'];
    const tag = STATUS[b.status] ? STATUS[b.status].tag : '';
    return [`*${tag}*`, ``, b.content || 'À compléter'];
  }

  function toJSON(project) {
    const d = DOMAINS[project.domain] || DOMAINS.saas;
    return JSON.stringify({
      schema: 'inkling/v1',
      generatedAt: new Date().toISOString(),
      project: {
        id: project.id, title: project.title, domain: d.label, idea: project.idea,
        maturityScore: maturityScore(project),
        answers: project.answers, validated: project.validated || {},
        specs: (project.specs || []).map(b => ({ id: b.id, title: b.title, status: b.status, content: b.content })),
      },
    }, null, 2);
  }

  return { detectDomain, getPillars, getAllQuestions, answeredCount, pillarProgress, maturityScore, challenges, genSpecs, toMarkdown, toJSON };
})();
