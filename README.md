<div align="center">
  <img src="src/assets/logo-koda.png" alt="KODA Logo" height="80" />

  <h1>KODA — Productivity & Focus Manager</h1>

  <p>
    <strong>Organisez vos tâches, maîtrisez votre temps, analysez vos performances.</strong><br/>
    Une application web de productivité tout-en-un, pensée pour les esprits ambitieux.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind" />
    <img src="https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white" alt="Vite" />
  </p>
</div>

---
https://koda-gray.vercel.app/

## Sommaire

- [Présentation](#présentation)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture du projet](#architecture-du-projet)
- [Installation et démarrage](#installation-et-démarrage)
- [Variables d'environnement](#variables-denvironnement)
- [Scripts disponibles](#scripts-disponibles)

---

## Présentation

**KODA** est une application web de productivité personnelle qui combine gestion de tâches, minuteur Pomodoro et analytiques de performance dans une interface moderne et animée. Conçu pour les professionnels et étudiants qui souhaitent mieux structurer leur journée de travail, KODA vous aide à rester concentré, à avancer sur vos projets et à visualiser vos progrès.

L'application repose sur une architecture full-stack avec **React** en frontend et **Supabase** en backend (base de données PostgreSQL, authentification, temps réel). Elle supporte plusieurs langues (FR, EN, ES) et un thème clair/sombre.

---

## Fonctionnalités

### Tableau de bord
Le dashboard centralise toutes les informations clés en un coup d'œil :
- **Widget de bienvenue** personnalisé selon l'heure de la journée
- **Carte profil** avec avatar et statistiques utilisateur
- **Progression hebdomadaire** du temps de travail et des objectifs
- **Time Tracker** intégré au tableau de bord
- **Calendrier interactif** pour visualiser les sessions et tâches par date
- **Heatmap de concentration** (style GitHub) pour identifier les jours les plus productifs
- **Statistiques rapides** : tâches complétées, en cours, temps de focus

### Gestion des tâches (Kanban)
Un tableau Kanban complet avec drag-and-drop :
- **3 colonnes** : À faire / En cours / Terminé
- **Création rapide** de tâches via modal ou raccourcis clavier
- **Détail de tâche** : titre, description, priorité, tags, projet associé, date d'échéance
- **Filtres avancés** par priorité, tag, projet ou statut
- **Gestion de projets** : regroupez vos tâches par projet
- **Système de tags** colorés pour catégoriser vos tâches
- **Raccourcis clavier** : `Alt+N` (nouvelle tâche), `Alt+P` (projets), `1/2/3` (créer dans une colonne), `,` (aide raccourcis)

### Mode Focus (Pomodoro)
Un minuteur de concentration inspiré de la technique Pomodoro :
- **Minuteur configurable** : durée de focus et de pause personnalisables
- **Association à une tâche** : liez chaque session à une tâche en cours
- **Historique des sessions** : consultez vos 5 dernières sessions avec durée et heure
- **Notifications sonores** : alerte en fin de session (activable/désactivable)
- **Sessions de pause** automatiques après chaque cycle de focus

### Analytiques
Visualisez et mesurez vos performances sur la durée :
- **Temps de focus de la semaine** en heures et minutes
- **Pourcentage d'objectif atteint** par rapport à votre goal quotidien
- **Meilleur jour de la semaine** : jour où vous avez été le plus productif
- **Record de série (streak)** : nombre de jours consécutifs avec focus
- **Graphique hebdomadaire** (bar chart) de la répartition du temps par jour
- **Heatmap annuelle** de concentration (vue calendrier sur 52 semaines)

### Paramètres
Personnalisez KODA selon vos habitudes :
- **Éditeur de profil** : nom, avatar, informations personnelles
- **Réglages du minuteur** : durée de focus, durée de pause, objectif journalier, heure de début de journée
- **Notifications** : activer/désactiver le son, délai de rappel (12h / 24h / 48h)
- **Préférences** : mode sombre/clair, pauses automatiques
- **Intégrations** (à venir) : Google Calendar, Notion, Todoist
- **Tutoriel d'onboarding** : possibilité de relancer le guide de démarrage

### Authentification
- Inscription / Connexion sécurisée via **Supabase Auth**
- Routes protégées avec redirection automatique
- Déconnexion depuis la navigation ou les paramètres

### Expérience utilisateur
- **Animations fluides** sur toutes les pages et transitions (Framer Motion)
- **Design responsive** : adapté mobile, tablette et desktop
- **Multi-langue** : Français, Anglais, Espagnol
- **Thème clair / sombre** avec persistance du choix
- **Onboarding interactif** pour les nouveaux utilisateurs

---

## Stack technique

| Catégorie | Technologie |
|---|---|
| Framework UI | React 18 + TypeScript |
| Build tool | Vite 5 |
| Style | Tailwind CSS 3 + shadcn/ui |
| Animations | Framer Motion |
| Routing | React Router DOM v6 |
| État serveur | TanStack Query v5 |
| État client | Zustand |
| Backend / Auth | Supabase (PostgreSQL + Auth) |
| Formulaires | React Hook Form + Zod |
| Graphiques | Recharts |
| Drag & Drop | @dnd-kit |
| Thème | next-themes |
| Tests | Vitest + Testing Library |

---

## Architecture du projet

```
KODA/
├── src/
│   ├── assets/              # Ressources statiques (logo, images)
│   ├── components/
│   │   ├── auth/            # ProtectedRoute, AuthForms
│   │   ├── dashboard/       # Widgets du tableau de bord
│   │   ├── kanban/          # Board, colonnes, cartes, modals de tâches
│   │   ├── layout/          # DashboardLayout, navigation principale
│   │   ├── notifications/   # Provider de notifications
│   │   ├── onboarding/      # Flow d'onboarding interactif
│   │   ├── projects/        # Gestionnaire de projets
│   │   ├── settings/        # Éditeur de profil, sections paramètres
│   │   ├── tags/            # Système de tags
│   │   ├── timer/           # FocusTimer (Pomodoro)
│   │   └── ui/              # Composants shadcn/ui (Button, Dialog, etc.)
│   ├── hooks/
│   │   ├── useAuth.tsx      # Contexte d'authentification
│   │   ├── useData.ts       # Hooks CRUD (tâches, sessions, profil)
│   │   ├── useAnalyticsData.ts  # Hooks pour les stats et heatmap
│   │   ├── useLanguage.tsx  # i18n (FR/EN/ES)
│   │   ├── useTimerStore.ts # Store Zustand du minuteur
│   │   └── useTaskFilters.ts    # Logique de filtrage des tâches
│   ├── integrations/        # Client Supabase
│   ├── pages/
│   │   ├── Landing.tsx      # Page d'accueil publique
│   │   ├── Auth.tsx         # Authentification
│   │   ├── Index.tsx        # Dashboard
│   │   ├── Tasks.tsx        # Kanban board
│   │   ├── Focus.tsx        # Mode focus / Pomodoro
│   │   ├── Analytics.tsx    # Analytiques
│   │   └── Settings.tsx     # Paramètres
│   ├── types/               # Types TypeScript globaux
│   └── App.tsx              # Routing, providers, transitions
├── supabase/
│   ├── migrations/          # Migrations de base de données
│   └── functions/           # Edge functions Supabase
└── public/                  # Fichiers publics statiques
```

---

## Installation et démarrage

### Prérequis

- [Node.js](https://nodejs.org/) v18 ou supérieur
- [npm](https://www.npmjs.com/) ou [bun](https://bun.sh/)
- Un projet [Supabase](https://supabase.com/) (gratuit)

### Étapes

```sh
# 1. Cloner le dépôt
git clone <URL_DU_REPO>
cd KODA

# 2. Installer les dépendances
npm install
# ou
bun install

# 3. Configurer les variables d'environnement (voir section suivante)
cp .env.example .env.local

# 4. Lancer le serveur de développement
npm run dev
```

L'application sera disponible sur `http://localhost:5173`.

---

## Variables d'environnement

Créez un fichier `.env.local` à la racine du projet avec les valeurs suivantes, disponibles dans votre tableau de bord Supabase (Project Settings > API) :

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=votre_cle_anon_publique
```

---

## Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Lance le serveur de développement avec hot-reload |
| `npm run build` | Compile l'application pour la production |
| `npm run preview` | Prévisualise le build de production en local |
| `npm run lint` | Analyse le code avec ESLint |
| `npm run test` | Lance les tests unitaires avec Vitest |
| `npm run test:watch` | Lance les tests en mode watch |

---

<div align="center">
  <sub>© 2024 KODA — Tous droits réservés.</sub>
</div>
