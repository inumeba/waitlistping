# WaitlistPing

**Créez une page de waitlist en 30 secondes. Partagez le lien. Notifiez tout le monde au lancement.**

WaitlistPing permet aux créateurs de valider rapidement une idée en lançant une waitlist avec système de parrainage viral (inspiré de Robinhood / Superhuman), branding personnalisable et notification email en un clic.

**Production :** https://waitlistping.vercel.app

---

## Fonctionnalités

### Core
- **Création de waitlist** — Formulaire simple (nom, description, email) → slug unique auto-généré → accès immédiat au dashboard
- **Page publique** — `/w/{slug}` avec compteur d'inscrits en temps réel et formulaire d'inscription
- **Inscription email** — Email de bienvenue automatique via Resend, détection des doublons
- **Lancement en 1 clic** — Le créateur lance → tous les inscrits reçoivent un email de notification

### Authentification
- **Magic Link** — Connexion sans mot de passe par email (lien valable 15 min)
- **Tokens HMAC-SHA256** — Payload base64url + signature, sessions de 7 jours
- **Cookies HttpOnly** — Secure en production, SameSite=Lax

### Système de parrainage viral
- **Code de parrainage unique** — Chaque inscrit reçoit un code (8 caractères hex)
- **Lien de parrainage** — `/w/{slug}?ref={code}` tracké à l'inscription
- **Position dans la file** — Plus tu parraines, plus tu montes
- **Page de statut** — `/w/{slug}/ref/{code}` : position, nombre de parrainages, liste des filleuls
- **Classement Top Parrains** — Dashboard avec médailles 🥇🥈🥉

### Branding & Monétisation
- **Couleur personnalisée** — 8 presets + color picker, appliquée sur toute la page publique
- **Logo personnalisé** — URL affichée en haut de la page publique
- **Aperçu en direct** — Prévisualisation dans le dashboard avant sauvegarde
- **Plan Free / Pro** — Le badge "Propulsé par WaitlistPing" s'affiche sur le plan gratuit, masqué sur le plan Pro

---

## Tech Stack

| Couche | Technologie |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **Langage** | TypeScript 5 |
| **Styling** | Tailwind CSS v4 |
| **Base de données** | Supabase (PostgreSQL) |
| **Emails** | Resend |
| **Auth** | HMAC-SHA256 custom + magic links |
| **Déploiement** | Vercel |

---

## Structure du projet

```
waitlistping/
├── supabase-schema.sql              # Schéma BDD complet
├── src/
│   ├── lib/
│   │   ├── auth.ts                  # Tokens HMAC, magic links
│   │   ├── email.ts                 # Envoi emails via Resend
│   │   ├── supabase.ts             # Client Supabase (lazy proxy)
│   │   └── types.ts                 # Interfaces TypeScript
│   └── app/
│       ├── page.tsx                 # Page d'accueil (création waitlist)
│       ├── api/
│       │   ├── waitlist/route.ts    # POST: créer une waitlist
│       │   ├── join/route.ts        # POST: rejoindre une waitlist
│       │   ├── launch/route.ts      # POST: lancer + notifier
│       │   ├── branding/route.ts    # PUT: modifier le branding
│       │   └── auth/
│       │       ├── magic-link/route.ts  # POST: envoyer magic link
│       │       └── verify/route.ts      # GET: vérifier + cookie
│       ├── dashboard/[slug]/
│       │   ├── page.tsx             # Dashboard créateur
│       │   ├── branding-settings.tsx # Personnalisation couleurs/logo
│       │   ├── launch-button.tsx    # Bouton de lancement
│       │   ├── copy-link.tsx        # Copier le lien public
│       │   └── dashboard-login.tsx  # Formulaire magic link
│       └── w/[slug]/
│           ├── page.tsx             # Page publique waitlist
│           ├── join-form.tsx        # Formulaire inscription + referral
│           └── ref/[code]/
│               ├── page.tsx         # Statut de parrainage
│               └── referral-status.tsx
```

---

## Variables d'environnement

Créez un fichier `.env.local` à la racine :

```env
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
SUPABASE_SERVICE_ROLE_KEY=votre_service_role_key
RESEND_API_KEY=re_votre_cle_resend
AUTH_SECRET=une_cle_secrete_longue_et_aleatoire
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

| Variable | Requis | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL du projet Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Clé service role Supabase |
| `RESEND_API_KEY` | ✅ | Clé API Resend |
| `AUTH_SECRET` | ✅ | Secret pour signer les tokens HMAC |
| `NEXT_PUBLIC_APP_URL` | ⚠️ | URL de l'app (fallback: `http://localhost:3000`) |

---

## Base de données

Exécutez le fichier `supabase-schema.sql` dans l'éditeur SQL de Supabase. Il crée :

### Table `waitlists`
| Colonne | Type | Description |
|---|---|---|
| `id` | UUID | Clé primaire |
| `slug` | TEXT | Identifiant unique dans l'URL |
| `name` | TEXT | Nom du projet |
| `description` | TEXT | Description courte |
| `creator_email` | TEXT | Email du créateur |
| `launched` | BOOLEAN | Statut de lancement |
| `primary_color` | TEXT | Couleur principale (#hex) |
| `logo_url` | TEXT | URL du logo |
| `plan` | TEXT | `free` ou `pro` |

### Table `subscribers`
| Colonne | Type | Description |
|---|---|---|
| `id` | UUID | Clé primaire |
| `waitlist_id` | UUID | FK → waitlists |
| `email` | TEXT | Email de l'inscrit |
| `referral_code` | TEXT | Code de parrainage unique |
| `referred_by` | TEXT | Code du parrain |
| `referral_count` | INTEGER | Nombre de filleuls |

### Fonction RPC
- `increment_referral_count(ref_code)` — Incrémente atomiquement le compteur de parrainages

---

## Installation

```bash
# Cloner le projet
git clone https://github.com/votre-repo/waitlistping.git
cd waitlistping

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env.local
# → Remplir les valeurs dans .env.local

# Exécuter le schéma SQL dans Supabase
# → Copier le contenu de supabase-schema.sql dans l'éditeur SQL Supabase

# Lancer en développement
npm run dev
```

Ouvrir http://localhost:3000.

---

## Déploiement (Vercel)

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel --prod

# Ajouter les variables d'environnement
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add RESEND_API_KEY production
vercel env add AUTH_SECRET production
vercel env add NEXT_PUBLIC_APP_URL production
```

---

## Routes API

| Route | Méthode | Auth | Description |
|---|---|---|---|
| `/api/waitlist` | POST | — | Créer une waitlist |
| `/api/join` | POST | — | Rejoindre une waitlist |
| `/api/launch` | POST | Cookie | Lancer + notifier les inscrits |
| `/api/branding` | PUT | Cookie | Modifier couleur/logo |
| `/api/auth/magic-link` | POST | — | Envoyer un magic link |
| `/api/auth/verify` | GET | Token URL | Vérifier le magic link |

---

## Scripts

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run lint` | Linter ESLint |
