# Règles du dépôt — GameDev Academy

## Ce dépôt

Un site statique de cours et d'exercices (Unity C#, jeux HTML5, Python IA), avec deux petits sites annexes (`unity-csharp-lab/`, `initiation-duo/`). Pas de serveur, pas de compte, pas d'étape de compilation.

## Avant de proposer un changement

```sh
npm test
npm run test:browser
```

## Interdit ici

- Charger un script, un style ou une police depuis un autre site, y compris les fichiers de ce dépôt via un CDN (WL-WEB-004). La page chargeait son propre code depuis `jsdelivr@main` : une modification n'était alors visible ni en local ni dans une PR.
- Écrire un gestionnaire dans le HTML (`onclick="…"`) ou un `<script>` dans une page : la politique est `script-src 'self'`. Seule `initiation-duo/` permet les scripts écrits dans le HTML, pour son bac à sable isolé ; voir `_headers`.
- Mettre dans du HTML ce que l'élève a saisi : son code est posé comme valeur du champ, jamais interprété (WL-WEB-002).
- Dire qu'un exercice validé « fonctionne » : la vérification n'exécute pas le code (WL-HONEST-001).
- Un exercice dont la solution ne passe pas sa vérification, ou dont le code de départ la passe déjà : `npm test` le refuse.
- Effacer ou réécrire la progression enregistrée (WL-DATA-001). Clés : `gamedevAcademy`, `duo-progress`, `duo-profile`, `duo-theme`.
- Modifier les fichiers de `vendor/` ; une bibliothèque ajoutée est copiée ici avec sa licence et listée dans `THIRD_PARTY_NOTICES.md` (WL-REPO-004).

## Autorisations

- Travail sur branche dédiée ; cinq pull requests ouvertes au plus (WL-PR-005).
- Ouvrir une PR, fusionner, modifier `main`, déployer : autorisation explicite du propriétaire (WL-PR-006).

## Règles communes

Ce dépôt suit la bible de production WarLike (dépôt `WarLike-Bible-`). Quand le contenu ou les capacités changent, le README et la version changent dans la même PR (WL-WORK-004).
