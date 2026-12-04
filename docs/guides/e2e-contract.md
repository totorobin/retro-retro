# Contrat UI ↔ tests E2E

Ce document fixe les sélecteurs que l'interface **doit** exposer pour que les scénarios Cucumber
(`tests/e2e`) puissent piloter l'application. Toute modification d'un `data-testid` doit être
répercutée ici **et** dans les steps.

Le canevas Konva n'expose pas de DOM : le conteneur `board-canvas` publie donc son état via des attributs
`data-*` (valeurs numériques en chaîne). Les données (éléments, post-its, verrous…) se vérifient via
l'API REST (`GET /api/boards/:id`) ou la base (`tests/e2e/helpers/dbFixtures.ts`).

## Authentification et accueil (existant)

| Élément | `data-testid` / attribut | Vue |
|---|---|---|
| Bouton de connexion Google (lien `/auth/google`) | `google-login` | LoginView |
| Formulaire de création de squad | `create-squad-form` | OnboardingView |
| Formulaire de rejoindre une squad | `join-squad-form` | OnboardingView |
| Titre de l'entête | `header-title` | AppHeader |
| Bouton menu burger | `burger-button` | AppBurgerMenu |
| Entrée "Basculer" vers une autre squad | `squad-switch` (`aria-current="true"` si active) | SquadHomeView |
| Entrée "Rejoindre ou créer une squad" | `menu-onboarding` | SquadHomeView |
| Entrée "Quitter la squad" / confirmation | `menu-leave-squad` / `menu-leave-squad-confirm` | SquadHomeView |
| Entrée "Dark Mode" / "Light Mode" | `menu-theme` (texte change) | SquadHomeView |
| Entrée "Se déconnecter" | `menu-logout` | SquadHomeView |
| Liste des membres | `member-list` > `member` (`data-online="true|false"`) | SquadHomeView |
| Liste des boards | `board-list` > `board-card` (`data-board-id`) | SquadHomeView |
| Miniature d'un board | `board-thumbnail` (img) / `board-thumbnail-placeholder` | SquadHomeView |
| Pastille de présence d'un board | `board-presence` | SquadHomeView |
| Bouton "Créer un board" | `create-board-button` | SquadHomeView |
| Champ titre / validation | `board-title-input` / `create-board-submit` | SquadHomeView |

## Board — structure générale

| Élément | `data-testid` / attribut | Notes |
|---|---|---|
| Titre du board (entête, haut-gauche) | `board-title` | texte = titre |
| Menu burger du board | `burger-button` (même composant) | |
| Entrée "Quitter le board" | `menu-leave-board` | redirige vers `/squad/:squadId` |
| Entrée "Générer un lien de partage" | `menu-share` | ouvre `share-modal` |
| Entrée "Dark Mode / Light Mode" | `menu-theme` | |
| Entrée "Créer un timer" (propriétaire) | `menu-timer` | ouvre `timer-modal` |
| Switch de mode (propriétaire uniquement) | `mode-switch` avec `data-mode="creation|presentation"` | absent pour un participant |
| Conteneur du canevas | `board-canvas` (voir attributs ci-dessous) | |
| Liste des participants (haut-droite) | `participant-list` > `participant` (`data-user-id`, `data-online="true|false"`, `data-highlighted="true|false"`) | clic = mise en évidence |
| Infobulle nom d'un participant | `participant-tooltip` | visible au survol |
| Mini-map (bas-droite) | `minimap` (clic = `data-x`/`data-y` non requis) | |
| Switch "Tout dévoiler" (présentation, bas-centre) | `reveal-all-switch` | absent en création |

### Attributs du conteneur `board-canvas`

| Attribut | Signification |
|---|---|
| `data-scale` | zoom courant du stage |
| `data-x`, `data-y` | position du stage (viewport) |
| `data-element-count` | nombre d'éléments rendus |
| `data-cursor-count` | nombre de curseurs distants affichés |
| `data-laser-count` | nombre de traits laser actifs |
| `data-selected-id` | identifiant de l'élément sélectionné (vide sinon) |
| `data-highlighted-user` | identifiant de l'utilisateur mis en évidence (vide sinon) |
| `data-locked-count` | nombre de post-its verrouillés par quelqu'un |
| `data-hidden-text-count` | nombre de post-its dont le texte n'est pas lisible par l'utilisateur courant |

Coordonnées écran d'un point canevas `(cx, cy)` : `screenX = rect.left + data.x + cx * scale`,
`screenY = rect.top + data.y + cy * scale` (rect = `getBoundingClientRect()` du conteneur).

## Barre d'outils gauche

| Outil | `data-testid` | Mode |
|---|---|---|
| Conteneur | `toolbar-left` (`data-mode`) | |
| Rectangle | `tool-rectangle` | création |
| Cercle / ovale | `tool-circle` | création |
| Polygone | `tool-polygon` | création |
| Image | `tool-image` (+ `image-input` : `<input type=file>` caché) | création |
| Texte | `tool-text` | création |
| Post-it | `tool-postit` | présentation |
| Trait laser | `tool-laser` | présentation |
| Pastille Avatars | `tool-stamp-avatar` | présentation |
| Pastille Smileys | `tool-stamp-emoji` | présentation |
| Pastille Symboles | `tool-stamp-symbol` | présentation |

Popups de pastilles : `popup-avatars` > `avatar-option` (`data-user-id`) ; `popup-emojis` >
`emoji-option` (`data-emoji`) ; `popup-symbols` > `symbol-option` (`data-symbol`).

## Panneau de propriétés (élément sélectionné)

| Champ | `data-testid` |
|---|---|
| Conteneur | `properties-panel` (`data-element-type`) |
| Couleur de fond | `prop-fill-color` (input color) |
| Opacité (0–100) | `prop-fill-opacity` (input range) |
| Couleur de bordure | `prop-stroke-color` ; épaisseur `prop-stroke-width` |
| Couleur par défaut des post-its de la zone | `prop-postit-default-color` |
| Palette couleur post-it | `prop-postit-color` (boutons `data-color`) |
| Taille de police / couleur texte | `prop-font-size` / `prop-font-color` |
| Éditeur de texte du post-it | `postit-editor` (textarea) |
| Éditeur de texte du bloc texte | `text-editor` (textarea) |
| Rendre visible (œil) | `prop-reveal` |
| Réactions (menu) | `reaction-option` (`data-emoji`) |
| Supprimer | `prop-delete` |

## Timer

| Élément | `data-testid` |
|---|---|
| Modale de configuration | `timer-modal` |
| Boutons de durée rapide | `timer-preset` (`data-minutes="1|3|5|10"`) |
| Saisie minutes / secondes | `timer-minutes` / `timer-seconds` |
| Démarrer | `timer-start` |
| Overlay | `timer-overlay` (`data-status="running|paused|expired"`) |
| Décompte affiché | `timer-display` (texte `MM:SS`) |
| Pause / Reprendre / Arrêter (propriétaire) | `timer-pause` / `timer-resume` / `timer-stop` |

## Partage

| Élément | `data-testid` |
|---|---|
| Modale | `share-modal` |
| URL affichée | `share-url` (texte = `<origin>/?boardId=<id>`) |
| Bouton copier (texte devient "Copié !") | `share-copy` |

## Miniatures

Le board envoie sa miniature à la sortie et après 10 s d'inactivité ; la page d'accueil affiche
`board-thumbnail` une fois la miniature générée (`board-thumbnail-placeholder` sinon).
