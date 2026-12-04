# Points à connaître — Rétro Rétro

Ce document rassemble ce qu'il faut savoir pour comprendre, lancer, tester et faire évoluer
l'application. Il décrit l'état réel du code au moment de l'écriture (21 tâches implémentées,
78 scénarios E2E verts).

---

## 1. Vue d'ensemble

| Partie | Chemin | Rôle |
|---|---|---|
| API | `apps/api` | Express 5 + Socket.io + Mongoose, architecture en couches (ADR-0019) |
| Webapp | `apps/webapp` | Vue 3 + Pinia + vue-router + vue-konva (canevas Konva, ADR-0017) |
| Types partagés | `libs/shared-types` | Modèles, contrats Socket.io, logique pure du timer et des zones (ADR-0005) |
| Bibliothèque UI | `libs/ui` | Composants génériques (bouton, modale, switch, avatar) (ADR-0007) |
| Tests E2E | `tests/e2e` | Cucumber + Playwright, features dans `docs/scenarios` (ADR-0008) |
| Décisions | `docs/decisions` | ADR au format MADR (ADR-0000 à 0020) |
| Tâches | `docs/taches` | Spécification des tâches 0001 à 0021 |

Stack imposée par les ADR : TypeScript partout, pnpm monorepo, MongoDB, CSS natif avec variables
(pas de framework CSS), Google OAuth (mock en test), Socket.io pour le temps réel.

## 2. Lancer le projet

```bash
pnpm install
docker compose up -d        # MongoDB 7 sur le port 27017
pnpm dev                    # API :4000, webapp :3000 (proxy /api, /auth, /uploads, /socket.io)
pnpm test:unit              # Vitest, API (17 tests)
pnpm test:e2e               # Cucumber, 78 scénarios / 633 steps ; nécessite Mongo + pnpm dev
```

- Pas de fichier `.env` créé (une règle de sécurité a bloqué sa création). Les variables sont lues
  depuis l'environnement ; le modèle est `apps/api/.env.example`.
- Sans `GOOGLE_CLIENT_ID`, la connexion réelle est désactivée (avertissement au démarrage), mais les
  tests fonctionnent.
- La webapp et l'API partagent la même origine via le proxy Vite : cookies de session et WebSocket
  fonctionnent sans CORS.
- Le devcontainer et la CI/CD (ADR-0014) : le devcontainer est écrit mais non testé ; la CI/CD n'est
  pas faite.

## 3. Modèle de données (MongoDB)

- `users` : `googleId` (unique), `email`, `firstName`, `lastName`, `avatarUrl`.
- `squads` : `name`, `adminId`, `members[{userId, role, joinedAt}]`. Le profil des membres n'est pas
  stocké : il est joint à la lecture (`withProfiles`).
- `boards` : `title`, `squadId`, `ownerId`, `mode` (`creation` | `presentation`), `thumbnailUrl`, timestamps.
  Écart avec la tâche 0006 : pas de tableau `elements` ; les éléments se récupèrent par `boardId`.
- `boardelements` : une collection unique pour tous les types (`SHAPE`, `POSTIT`, `IMAGE`, `TEXT`,
  `STAMP`), champs spécifiques optionnels (ADR-0010). `ownerId` joue le rôle d'`authorId` pour les post-its
  et pastilles.
- `sessions` : sessions Express (connect-mongo).
- Les laser et les timers ne sont **jamais** persistés (ils vivent en mémoire serveur ou en flux).

## 4. Authentification et mock E2E (ADR-0009, ADR-0020)

- Passport + `passport-google-oauth20`. `returnTo` (`?boardId=` / `?squadId=`) est lu **avant**
  `req.logIn`, car Passport régénère la session.
- Le mock : middleware `mockAuth` qui lit `mock_user_id` (cookie, en-tête `x-mock-user-id`, ou query)
  et restaure `req.session.passport`. Actif uniquement si `NODE_ENV !== 'production'`.
- **Écart avec ADR-0020** : pour tester la création de compte, j'ai ajouté `POST /api/test/google-login`,
  monté seulement hors production. Il exécute la même fonction `findOrCreateFromGoogle` que le callback.
- `POST /auth/logout` efface le cookie `mock_user_id` (sinon le mock reconnecterait l'utilisateur).
- Routes `/api/*` protégées par `requireAuth` (401 sans session). Accès au board : appartenance à la
  squad propriétaire (403 sinon).

## 5. Temps réel (Socket.io, ADR-0004, ADR-0012, ADR-0015)

- Authentification du socket : les middlewares de session et Passport sont réutilisés sur le handshake
  (`io.engine.use`).
- Salles : `board:<id>` (un board) et `squad:<id>` (page d'accueil). Un socket ne rejoint qu'un board à la
  fois.
- Présence en mémoire (`presenceService`) : participants par board, connexions par squad, nombre de
  spectateurs par board. Un utilisateur avec deux onglets reste « connecté » tant qu'un onglet est ouvert.
- Événements complets : `libs/shared-types/src/socket-events.ts`.
- Curseurs : coordonnées canevas, émis au plus toutes les 33 ms, jamais hors canevas.
- Laser : points envoyés en flux (~33 ms), `laser:end` au relâchement, effacement 10 s après
  `timestamp` serveur. État local au module (pas Pinia, conformément à la tâche 0012).
- Timer : état serveur en mémoire ; le décompte est recalculé côté client (`computeTimerRemaining`).
  Dérive d'horloge entre client et serveur non corrigée (l'instant de départ est l'horloge serveur).

### Concurrence (ADR-0012)
- LWW pour toutes les modifications d'éléments : la dernière écriture reçue par le serveur gagne.
- Verrou uniquement sur les post-its : `element:lock` acquis au début du déplacement, libéré au
  `element:unlock`. **Libération automatique après 5 s** côté serveur, sans renouvellement côté client :
  un déplacement très long peut perdre son verrou.
- Les règles d'autorisation sont des fonctions pures (`elementRules.ts`) couvertes par des tests unitaires.

## 6. Règles métier retenues

| Sujet | Règle implémentée |
|---|---|
| Création en mode Création | rectangle, cercle, polygone, image, texte |
| Création en mode Présentation | post-it, pastilles (avatars, smileys, symboles) |
| Modification des formes | seulement en mode Création |
| Texte d'un post-it | seul le créateur le modifie |
| Dévoilement | créateur seul, individuel (`prop-reveal`) ou global (`Tout dévoiler`), mode Présentation |
| Suppression | créateur ou propriétaire du board |
| Mode du board | seul le propriétaire le change ; réversible ; persisté ; diffusé |
| Couleur de post-it | héritée de la zone (forme avec `postitDefaultColor`) à la création et au dépôt |
| Timer | propriétaire seulement (lancement, pause, reprise, arrêt) |
| Réactions | bascule : un deuxième clic du même utilisateur retire sa réaction |
| Upload | images uniquement, 5 Mo max (ADR-0013), stockées dans `apps/api/uploads` |
| Squad | l'admin ne peut pas quitter sa squad (transfert non implémenté) |

## 7. Points de vigilance (à corriger en priorité)

1. **Confidentialité des post-its** : le masquage du texte n'est fait qu'au rendu. Le texte reste dans les
   payloads `element:create` / `element:update` diffusés à tous les clients. Un participant averti peut
   lire un texte non dévoilé. Correctif : diffuser une version masquée par destinataire (ou ne diffuser le
   texte qu'au créateur tant que `isTextVisible` est faux). L'API REST `GET /api/boards/:id` renvoie aussi
   le texte à tout membre.
2. **Verrou expirant** : 5 s sans renouvellement pendant un drag long (voir §5).
3. **Miniature au rechargement brutal** : la capture ne part qu'à la sortie via le bouton ou après 10 s
   d'inactivité ; une fermeture d'onglet ne la déclenche pas (pas de `beforeunload` fiable).
4. **Scénario « grisé à la déconnexion »** : attend jusqu'à 20 s (détection Socket.io variable). Peut
   échouer sous forte charge.
5. **Pas de `pnpm-lock` à relire** : les dépendances sont celles résolues au moment de l'installation
   (Vue 3.5, Konva 10, vue-konva 4, Express 5, Mongoose 9, vitest 3.2).

## 8. Écarts volontaires avec les tâches ou ADR (à valider)

| Sujet | Décision prise | Pourquoi |
|---|---|---|
| Thème clair (0003) | `data-theme="light"` au lieu de supprimer l'attribut | Sinon le thème sombre du système reprend le dessus |
| Édition du post-it (0016) | Textarea dans le panneau latéral, pas en overlay inline | Plus simple à sécuriser et à tester ; le texte du bloc texte (0019) est bien en overlay |
| Mise en évidence (0011) | Assombrissement par opacité, pas de flou | Pas de filtre Konva de flou dans le budget |
| Pastilles avatars (0021) | Image carrée, pas de masque circulaire | Simplicité ; initiales en cercle si pas de photo |
| Curseurs | Couleur calculée depuis l'identifiant (hash), pas un thème | Couleur par utilisateur |
| Traits « traits » en mode Création (board docs) | Non implémentés | Pas de tâche correspondante |
| `elements` dans `boards` (0006) | Absent | Requête par `boardId` plus simple |
| Mock E2E (0020 ADR) | Endpoint `/api/test/google-login` | Tester la création de compte |

## 9. Tests

- **Unitaires (Vitest, `apps/api/test`)** : règles de permission, timer partagé, présence. 17 tests.
- **E2E (Cucumber + Playwright, `tests/e2e`)** :
  - features dans `docs/scenarios/*.feature` (français, `# language: fr`) ;
  - steps dans `tests/e2e/steps/*.steps.ts`, regroupés par domaine ; `common.steps.ts` contient les
    étapes partagées ;
  - `support/` : monde de test (un contexte navigateur par acteur), hooks (navigateur partagé, nettoyage
    MongoDB après chaque scénario) ;
  - `helpers/` : `sessionMock` (cookie `mock_user_id`), `dbFixtures` (insertion directe + traçage pour
    nettoyage), `canvas` (coordonnées écran ↔ canevas) ;
  - le rapport est dans `tests/e2e/reports/`.
- **Contrat UI ↔ tests** : `docs/guides/e2e-contract.md` liste les `data-testid` et les attributs
  `data-*` du canevas (`data-scale`, `data-x`, `data-element-count`, `data-laser-count`,
  `data-locked-count`, `data-hidden-text-count`…). Toute modification d'un sélecteur doit suivre ce contrat.
- **Pièges rencontrés** (utiles pour écrire de nouveaux steps) :
  - Cucumber transmet les captures numériques `(\d+)` sous forme de nombres : convertir avec `String()`
    avant `toHaveAttribute`.
  - Les phrases des features commencent souvent par « Et que » : les patterns doivent accepter
    `(?:que )?`.
  - Les fixtures insèrent directement en base, sans diffusion : il faut recharger les pages concernées et
    attendre que le participant ait rejoint la salle (`data-online="true"`).
  - Le canevas est centré sur (0, 0) à l'ouverture : les coordonnées de test doivent rester dans la zone
    visible (fenêtre 1280 × 720).
  - Les coordonnées écran d'un point du board se calculent via `data-x`, `data-y`, `data-scale`.

## 10. Organisation du code (webapp)

- `views/BoardView.vue` : orchestration (chargement, socket, menu burger, modales, miniature).
- `components/board/` : `BoardCanvas` (stage, zoom, pan, dispatch des outils), `BoardContent` (couches
  de contenu), `BoardElements` (rectangles, cercles, polygones, images, transformer), `PostitNodes`,
  `TextNodes`, `StampNodes`, `LaserLayer`, `RemoteCursors`, `*Draft*` (aperçus), `PropertiesPanel`,
  `ToolbarLeft`, `ModeSwitch`, `ParticipantList`, `MiniMap`, `TimerOverlay`, `TimerModal`,
  `ShareModal`, `StampPopup`, `TextEditor`.
- `composables/` : `useBoardSocket` (toutes les écoutes temps réel), `useCreationTools` (dispatch d'un clic
  vers l'outil actif), `useShapeDraft`, `usePolygonDraft`, `useLaserDrawing`, `useCursorBroadcast`,
  `usePostitActions`, `useShapePersistence`, `useTextTool` / `useTextCommit`, `useStampTool`,
  `useImageImport`, `useThumbnail`, `imageCache`, `minimap`, `laserStrokes`.
- `stores/` (Pinia) : `board` (éléments, mode, outil, viewport), `presence`, `timer`, `auth`, `squad`,
  `theme`.
- Limite de taille de fichier (ADR-0018 : 250 lignes) : `BoardCanvas.vue` est à 250 ; toute nouvelle
  fonctionnalité doit passer par un composable ou un sous-composant.

## 11. Pistes d'évolution

- Corriger la confidentialité des post-its (point 7.1) avant toute mise en production.
- Renouveler le verrou pendant un déplacement (ping toutes les 2 s).
- Diffusion Socket.io par destinataire pour les éléments sensibles.
- Mise à jour du timer par rapport à l'horloge serveur (décalage d'horloge).
- Remplacer le mode de rendu du sélecteur de fichier et le texte inline d'un post-it si le besoin est réel.
- CI/CD GitHub Actions + Docker + Clever Cloud (ADR-0014), non commencée.
- Migrer les `new: true` de Mongoose vers `returnDocument: 'after'` (avertissements au démarrage).
- Ajouter les tests de composants Playwright pour `libs/ui` (ADR-0008) : non faits.
