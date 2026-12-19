# Zone

Jeu d'entraînement en maths et physique-chimie (4e et seconde), dans l'esprit d'un jeu de bataille en ligne : une île, sept lieux (un par grand chapitre), des parties Construction chronométrées, des missions, une saison avec niveaux et tenues, et un jeu en escouade (objectif de la semaine, ligue, défis à relever).

Aucun compte : chaque joueur choisit un pseudo, et son appareil garde un identifiant aléatoire. Pas d'e-mail, pas de nom réel, pas d'IA.

## Fichiers

- `index.html` : le jeu (interface, progression, escouades).
- `questions.js` : tout le contenu pédagogique, séparé de l'habillage. Les deux programmes (`4e`, `2nde`) y sont décrits dans `PROGS`.
- `api/zone.js` : une Vercel Function qui garde les sauvegardes et les profils publics dans Upstash Redis.

## Mise en ligne (une fois)

1. Importer ce dépôt dans Vercel (Add New › Project › le dépôt › Deploy). Aucun réglage de build : c'est un site statique avec un dossier `api/`.
2. Dans le projet Vercel : Storage (ou Integrations) › Upstash for Redis › créer une base (choisir une région en Europe) › la connecter au projet. Vercel ajoute `KV_REST_API_URL` et `KV_REST_API_TOKEN`.
3. Settings › Environment Variables : ajouter `ZONE_ADMIN_KEY` avec un code secret de votre choix (au moins 12 caractères). C'est le « code parent » qui ouvre, dans les réglages du jeu, la progression détaillée de tous les joueurs.
4. Redéployer (Deployments › … › Redeploy) pour que les variables soient prises en compte.

Ensuite, chaque `git push` met le jeu à jour.

## Ce qui est stocké

- `p:<id>` : la sauvegarde complète d'un joueur, protégée par un jeton que seul son appareil connaît (stocké haché).
- `c:<id>` : son profil public (pseudo, classe, niveau, tenue, escouade, XP de la semaine, dernière partie). Visible des autres joueurs.
- `crew` : l'ensemble des identifiants de joueurs.

Un joueur peut récupérer sa partie sur un autre appareil avec son code de sauvegarde (Réglages › Changer d'appareil).

## Ajouter des questions ou une classe

Dans `questions.js`, chaque générateur renvoie `mk(question, bonneRéponse, [distracteurs], indice, figure?)`. Pour une nouvelle classe, ajouter une entrée dans `PROGS` (les sept lieux, chacun avec ses générateurs) puis la déclarer dans `CLASSES` en haut du script de `index.html` et dans `api/zone.js`.
