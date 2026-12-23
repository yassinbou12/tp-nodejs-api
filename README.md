# TP Node.js · API REST de publications

Ce projet utilise les modules natifs de Node.js 14 ou supérieur, sans dépendance à installer.

## Démarrage

Depuis le dossier du projet, exécuter dans l’ordre les commandes suivantes.

```bash
npm run seed
node test/seed.js
npm start
```

Ouvrir [l’interface locale](http://localhost:3000) pour rechercher, créer, modifier ou supprimer des publications. Les modifications restent dans le fichier local `posts.json`.

**Attention** — L’import nécessite Internet et remplace les données locales par les 100 publications de JSONPlaceholder. Arrêter le serveur avec Ctrl+C avant de refaire un import. Pour conserver les changements au prochain démarrage, lancer uniquement `npm start`.

## API

| Requête | Résultat |
| --- | --- |
| GET /api/posts | 200 · liste complète |
| GET /api/posts/1 | 200 · publication 1 |
| POST /api/posts | 201 · publication créée avec son identifiant |
| PUT /api/posts/1 | 200 · publication remplacée en conservant son identifiant |
| DELETE /api/posts/1 | 200 · publication supprimée |

Pour POST et PUT, utiliser le type `application/json` et fournir les trois champs.

```json
{"userId": 1, "title": "Premier post", "body": "Bonjour depuis Node.js !"}
```

Un corps invalide renvoie 400, une ressource absente 404, une méthode non autorisée 405 et une erreur de fichier 500.

## Tests

- Dans VS Code, installer REST Client et ouvrir `api-tests.http`. Démarrer le serveur puis cliquer sur **Send Request** dans l’ordre. Le POST fournit l’identifiant utilisé pour les requêtes suivantes.
- Pour les tests automatiques, exécuter `npm test`. Le test démarre une instance temporaire du serveur avec son propre fichier de données.

## Organisation

- `seed.js` télécharge les publications avec HTTPS.
- `postManager.js` exporte cinq fonctions CRUD asynchrones avec des callbacks. Une file d’attente ordonne les écritures au sein d’un seul processus.
- `server.js` traite les requêtes HTTP, valide les données et sert la page d’accueil.
- `client/index.html` utilise fetch pour communiquer avec le serveur.

Ce TP est conçu pour un usage local. Les routes sont accessibles sans authentification et le serveur autorise les requêtes CORS de toutes les origines.
