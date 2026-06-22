# xo-console — Contexte agent IA

> Ce fichier est lu automatiquement au début de chaque session. Ne pas le supprimer.

## Vue d'ensemble

**xo-console** est une application desktop cross-platform construite avec **Tauri 2**, **React 19**, **TypeScript** et **Vite 8**. Le projet est actuellement au stade template (commande `greet` de démonstration).

- **Nom produit** : `xo-console`
- **Identifiant bundle** : `rezolveai.xo-console`
- **Version** : `0.1.0`
- **Gestionnaire de paquets** : `pnpm`

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React 19, TypeScript 6, Vite 8 |
| Backend natif | Rust (edition 2021), Tauri 2 |
| Bridge | `@tauri-apps/api` — `invoke()` pour appeler des commandes Rust |
| Plugin | `tauri-plugin-opener` (ouvrir URLs/fichiers) |
| Node | v22 (`.nvmrc`) |

## Structure du projet

```
xo-console/
├── src/                    # Frontend React
│   ├── main.tsx            # Point d'entrée React
│   ├── App.tsx             # Composant racine
│   └── App.css             # Styles
├── src-tauri/              # Backend Rust / config Tauri
│   ├── src/
│   │   ├── main.rs         # Binaire (appelle xo_console_lib::run)
│   │   └── lib.rs          # Builder Tauri + commandes #[tauri::command]
│   ├── capabilities/
│   │   └── default.json    # Permissions (core:default, opener:default)
│   ├── tauri.conf.json     # Config app (fenêtre, build, bundle)
│   └── Cargo.toml          # Dépendances Rust
├── vite.config.ts          # Dev server port 1420, ignore src-tauri
├── package.json            # Scripts npm/pnpm
└── AGENTS.md               # Ce fichier
```

## Commandes utiles

```bash
pnpm install          # Installer les dépendances
pnpm dev              # Vite seul (frontend, port 1420)
pnpm tauri dev        # App complète (Vite + fenêtre Tauri)
pnpm build            # Build frontend → dist/
pnpm tauri build      # Build production (binaire + bundle)
```

## Architecture Tauri

### Ajouter une commande Rust

1. Déclarer dans `src-tauri/src/lib.rs` :

```rust
#[tauri::command]
fn ma_commande(arg: &str) -> String { /* ... */ }
```

2. L'enregistrer dans le handler :

```rust
.invoke_handler(tauri::generate_handler![greet, ma_commande])
```

3. L'appeler depuis React :

```typescript
import { invoke } from "@tauri-apps/api/core";
const result = await invoke("ma_commande", { arg: "valeur" });
```

### Permissions

Les capabilities Tauri 2 sont dans `src-tauri/capabilities/`. Toute nouvelle API Tauri (fs, dialog, shell, etc.) nécessite d'ajouter la permission correspondante dans `default.json`.

## Conventions de développement

- **Langue du code** : anglais (identifiants, commentaires techniques)
- **Modifications ciblées** : ne pas refactorer hors scope de la tâche
- **Frontend** : composants fonctionnels React, hooks, CSS modules ou fichiers `.css` existants
- **Backend** : commandes Tauri synchrones par défaut ; async si I/O ou opérations longues
- **Types** : TypeScript strict côté frontend ; `serde` pour la sérialisation Rust
- **Port dev** : `1420` (ne pas changer sans mettre à jour `tauri.conf.json`)

## État actuel

- Template Tauri + React par défaut
- Une commande `greet(name)` → `"Hello, {name}! You've been greeted from Rust!"`
- Fenêtre : 800×600, titre `xo-console`
- Pas de routing, pas de state management global, pas de tests configurés

## Fichiers clés à consulter avant de modifier

| Fichier | Rôle |
|---------|------|
| `src-tauri/src/lib.rs` | Commandes Rust, plugins, handler |
| `src-tauri/tauri.conf.json` | Config fenêtre, build, identifiant |
| `src-tauri/capabilities/default.json` | Permissions sécurité |
| `src/App.tsx` | UI principale |
| `vite.config.ts` | Config dev server Tauri/Vite |
| `package.json` | Dépendances et scripts |

## Notes pour l'agent

- Toujours exécuter les commandes soi-même (ne pas se contenter de les suggérer)
- Vérifier que `pnpm tauri dev` compile après des changements Rust
- Le crate Rust s'appelle `xo_console_lib` (suffixe `_lib` requis par Cargo/Tauri)
- `src-tauri/target/` et `node_modules/` sont des artefacts — ne pas modifier