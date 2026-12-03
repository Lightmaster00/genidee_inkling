/* ============ Inkling — Domain & Question Data ============ */
const DOMAINS = {
  saas: {
    id: 'saas', label: 'Application / SaaS', icon: '⬡', tagline: 'Logiciel, web app, outil interne',
    keywords: ['app', 'application', 'saas', 'logiciel', 'outil', 'plateforme', 'site', 'web', 'api', 'dashboard', 'tableau de bord', 'mobile', 'e-commerce', 'marketplace'],
    structureQuestions: [
      { id: 'q_parcours', label: "Quel est le parcours critique ? (le chemin idéal utilisateur)", sub: "Décris l'enchaînement des étapes clés.", type: 'textarea', placeholder: "Ex : inscription → onboarding → création du projet → partage…" },
      { id: 'q_entites', label: "Quelles sont les entités de données principales ?", sub: "Les objets centraux manipulés par le système.", type: 'textarea', placeholder: "Ex : Utilisateur, Projet, Commentaire…" },
      { id: 'q_regles', label: "Quelles règles métier non triviales ?", sub: "Les contraintes de logique qui ne doivent pas être oubliées.", type: 'textarea', placeholder: "Ex : un projet appartient à une équipe ; les exports sont limités au plan gratuit…" },
    ],
  },
  game: {
    id: 'game', label: 'Jeu vidéo', icon: '◆', tagline: 'Game design & développement de jeu',
    keywords: ['jeu', 'game', 'gameplay', 'rpg', 'fps', 'indie', 'vidéo-ludique', 'arcade', 'simulation'],
    structureQuestions: [
      { id: 'q_coreloop', label: "Quelle est la boucle de gameplay centrale (core loop) ?", sub: "La répétition qui donne envie de rejouer.", type: 'textarea', placeholder: "Ex : explorer → combattre → récupérer des ressources → améliorer l'équipement…" },
      { id: 'q_mecanique', label: "Quelle est la mécanique centrale ?", sub: "La signature du jeu — ce qui le rend unique.", type: 'textarea', placeholder: "Ex : gestion de ressources en temps réel avec dégradation…" },
      { id: 'q_progression', label: "Comment se structure la progression ?", sub: "Niveaux, récompenses, sensations de montée en puissance.", type: 'textarea', placeholder: "Ex : XP par mission → déblocage d'armes → choix de spécialisation…" },
    ],
  },
  diy: {
    id: 'diy', label: 'DIY / Produit physique', icon: '◈', tagline: 'Objet, fabrication, hardware',
    keywords: ['objet', 'fabrication', 'diy', 'maker', 'hardware', 'électronique', 'mécanique', 'bois', 'impression 3d', 'produit physique', 'prototy'],
    structureQuestions: [
      { id: 'q_fonction', label: "Quelle est la fonction physique de l'objet ?", sub: "Ce qu'il fait concrètement dans le monde réel.", type: 'textarea', placeholder: "Ex : maintenir une température stable pour un aquarium…" },
      { id: 'q_contraintes', label: "Quelles contraintes mécaniques / électroniques ?", sub: "Matériaux, dimensions, normes, sécurité.", type: 'textarea', placeholder: "Ex : IP54, charge max 5 kg, alimenté par USB-C…" },
      { id: 'q_bom', label: "Quels composants / matériaux principaux ? (BOM)", sub: "La nomenclature — liste les éléments clés.", type: 'textarea', placeholder: "Ex : carte microcontrôleur, capteur de température, boîtier ABS…" },
    ],
  },
};

const PILLARS = [
  {
    id: 'intention', num: '01', name: 'Intention & Thèse', icon: '◎',
    questions: [
      { id: 'q_objectif', label: "Quel est l'objectif principal du projet ?", sub: "Une phrase claire. Si tu ne peux pas le dire en une phrase, c'est que ce n'est pas encore un objectif.", type: 'text', placeholder: "Ex : Permettre à des artisans de partager leurs plans techniques…" },
      { id: 'q_probleme', label: "Quel problème résout-il ? Quelle émotion cherche-t-il à créer ?", sub: "Le cœur du projet — ce qui justifie son existence.", type: 'textarea', placeholder: "Ex : Les clients ne savent pas cadrer leurs projets…" },
      { id: 'q_cible', label: "Qui est la cible principale ?", sub: "Profil précis du premier utilisateur.", type: 'text', placeholder: "Ex : Freelances et petites agences créatives…" },
      { id: 'q_nonobjectifs', label: "Qu'est-ce que ce projet n'est PAS ? (non-objectifs)", sub: "Définir les limites protège le périmètre.", type: 'textarea', placeholder: "Ex : Ce n'est pas un outil de facturation ; ce n'est pas une marketplace…" },
    ],
  },
  {
    id: 'contraintes', num: '02', name: 'Contraintes Dures', icon: '▣',
    questions: [
      { id: 'q_budget', label: "Quel est le budget total estimé ? (en €)", sub: "Chiffre indicatif — mieux vaut une estimation basse qu'un oubli.", type: 'number', placeholder: "Ex : 5000" },
      { id: 'q_delai', label: "Quel est le délai visé ?", sub: "Du démarrage à la première livraison utilisable.", type: 'select', options: ['Moins d’un mois', '1 à 3 mois', '3 à 6 mois', 'Plus de 6 mois'] },
      { id: 'q_ambition', label: "Quelle est l'ambition du périmètre ?", sub: "Sois honnête — c'est ce qui déclenche les arbitrages.", type: 'select', options: ['MVP minimaliste', 'Produit complet v1', 'Ambitieux multi-plateformes'] },
      { id: 'q_competences', label: "Quelles compétences sont disponibles ?", sub: "Équipe, profils, savoir-faire.", type: 'textarea', placeholder: "Ex : 1 développeur full-stack, 1 designer…" },
      { id: 'q_outils', label: "Quel matériel / outils / stack est disponible ?", sub: "Ce qui existe déjà — pas ce qu'on aimerait avoir.", type: 'textarea', placeholder: "Ex : MacBook M2, compte Vercel gratuit, React…" },
    ],
  },
  {
    id: 'structure', num: '03', name: 'Architecture & Dynamique Centrale', icon: '◇',
    questions: [], // injected per domain at runtime
  },
  {
    id: 'risques', num: '04', name: 'Invariants & Risques', icon: '△',
    questions: [
      { id: 'q_invariants', label: "Quelles règles sont non négociables ?", sub: "Les invariants — ce qui ne doit jamais être violé.", type: 'textarea', placeholder: "Ex : Les données clients restent sur le territoire ; aucune donnée n'est envoyée à un tiers…" },
      { id: 'q_risques', label: "Quelles zones d'incertitude / points de rupture ?", sub: "Ce qui pourrait faire dérailler le projet.", type: 'textarea', placeholder: "Ex : Dépendance à un API tiers ; adoption incertaine…" },
      { id: 'q_niveau_risque', label: "Quel est votre niveau de risque perçu ?", sub: "Auto-évaluation — l'IA va vous challenge.", type: 'select', options: ['Faible', 'Modéré', 'Élevé'] },
    ],
  },
  {
    id: 'succes', num: '05', name: 'Critères de Réussite', icon: '◉',
    questions: [
      { id: 'q_livrables', label: "Quels livrables attendus ?", sub: "Ce qui doit exister à la fin.", type: 'textarea', placeholder: "Ex : Application déployée, documentation, 3 utilisateurs pilotes…" },
      { id: 'q_indicateurs', label: "Quels indicateurs de validation ? (définition de « fini »)", sub: "Comment saurez-vous que c'est réussi ?", type: 'textarea', placeholder: "Ex : Taux d'activation > 40 % ; feedback positif des pilotes…" },
    ],
  },
];

const STATUS = {
  validated: { label: 'Validé humain', cls: 'status-validated', tag: '[VALIDÉ HUMAIN]' },
  ai: { label: 'Complété IA', cls: 'status-ai', tag: '[COMPLÉTÉ IA]' },
  arbiter: { label: 'À arbitrer', cls: 'status-arbiter', tag: '[À ARBITRER]' },
};
