# Inkling — Maturation & Standardisation de projets (MVP)

Plateforme web qui transforme une idée brute en **dossier structuré, cohérent et exploitable** — pour un humain (client, prestataire, équipe) ou injecté directement dans une IA.

> « Passez d'une idée floue à un dossier de projet complet, arbitré et standardisé — prêt à être partagé à un humain ou injecté directement dans une IA. »

## Démarrage rapide

Aucune dépendance ni build requis (HTML/CSS/JS pur) :

```bash
python3 -m http.server 4173
# puis ouvrir http://localhost:4173/
```

(ou double-cliquer `index.html` — fonctionne aussi en `file://`, sauf le partage par lien qui nécessite un serveur HTTP pour l'encodage de la page publique).

## Ce que fait le MVP (vs cahier des charges)

| Phase | Implémenté | Détail |
|---|---|---|
| **Phase 1 — Initialisation** | ✅ | Saisie libre d'une idée, détection automatique du domaine (SaaS / Jeu vidéo / DIY) avec correction manuelle possible. |
| **Phase 2 — Maturation guidée** | ✅ | Questionnement progressif par paliers (1–3 questions à la fois) sur les 5 piliers : Intention & Thèse, Contraintes Dures, Architecture & Dynamique Centrale, Invariants & Risques, Critères de Réussite. Jauge de maturité globale + progression par pilier. |
| **Challenge IA** | ✅ | Moteur de détection d'incohérences en temps réel (délai × budget, ambition × budget, multijoueur temps réel × budget minimal, risque élevé non documenté…) avec alerte visuelle et marquage `[À ARBITRER]`. |
| **Phase 3 — Spécifications** | ✅ | Génération automatique des blocs (user stories pour SaaS, esquisse GDD pour Jeu vidéo, BOM/spécifications techniques pour DIY) avec statut de provenance `[COMPLÉTÉ IA]` → édition libre + validation humaine ou arbitrage. |
| **Phase 4 — Partage & Exports** | ✅ | Lien de partage interactif (page publique en lecture seule, commentaires locaux, message d'accueil personnalisé pour PME) · Export Markdown normalisé IA-Ready avec marqueurs de provenance · Export JSON Schema `inkling/v1` · PDF via impression navigateur. |
| **Espace PME** | ⚠️ Partiel | Liste des projets actifs, score de maturité moyen, arbitrages en attente, lien de cadrage personnalisé (nom du prestataire + message d'accueil). Pas encore : comptes utilisateurs réels, tableau de bord multi-clients, questions métiers sur mesure. |
| **Comptes & auth** | ❌ Non | Les données sont stockées localement dans le navigateur (localStorage) — aucune donnée n'est envoyée nulle part. |

## Architecture

```
index.html          Shell de l'application (SPA, hash router)
css/styles.css      Design system (thème éditorial sombre, accent ambré)
js/data.js          Domaines, piliers et questions par domaine
js/engine.js        Détection de domaine, moteur de challenges, maturité, génération des specs, exports Markdown/JSON
js/state.js         Persistance localStorage + commentaires locaux
js/views.js         Rendu des vues (home, wizard, specs, export, page publique)
js/app.js           Router hash + actions (App global)
```

**Principe clé :** le cahier des charges est un arbre de données structuré (JSON typé) — les vues Humaine, PDF et IA sont des rendus du même schéma, jamais des copies divergentes.

## Limites connues (MVP)

- **IA simulée par règles** : la détection de domaine, le challenge et la génération de spécifications sont déterministes (règles + templates) — pas d'appel à un LLM réel. L'architecture est prête pour brancher des *Structured Outputs* derrière `Engine` sans changer les vues.
- **Partage** : le lien encode tout le dossier dans l'URL (base64url) — fonctionne hors ligne et sur n'importe quel appareil, mais ne persiste pas de commentaires côté serveur ; les commentaires sont enregistrés localement par navigateur.
- **PDF** : généré via la boîte d'impression du navigateur (enregistrer en PDF) plutôt qu'un moteur de rendu dédié.
- Pas de comptes, pas de backend, pas de chiffrement au repos — à prévoir avant toute mise en production réelle.
