# 🎮 GameDev Academy

Un site pour apprendre à faire des jeux par la pratique : Unity C#, jeux HTML5 en JavaScript et IA de jeu en Python. Des cours avec leur code commenté, des exercices avec vérification et correction. Version 1.1.0.

Le site est statique : pas de compte, pas de serveur, la progression reste dans le navigateur.

## Lancer

```sh
python3 -m http.server 8000    # puis ouvrir http://localhost:8000
```

Tout est servi depuis ce dossier : le site fonctionne sans connexion.

## Vérifier une modification

```sh
npm test                 # exercices, cours, page, politique de sécurité
npm run test:browser     # parcours complet dans un navigateur (demande Playwright)
```

`npm test` n'installe rien. Il vérifie entre autres que **la solution de chaque exercice passe sa propre vérification** et que **le code de départ ne la passe jamais**.

## Contenu

| Partie | Contenu | Fichiers |
| --- | --- | --- |
| Unity C# | 6 chapitres | `js/course.js` |
| Jeux HTML5 | 4 modules | `js/course.js` |
| Python IA | 4 modules | `js/python-ai.js` |
| Exercices | 17 (8 Unity, 5 web, 4 Python), listés dans [`EXERCICES-LISTE.md`](EXERCICES-LISTE.md) | `js/exercises.js` |
| Laboratoire Unity C# | Un bac à sable qui analyse un script simple et déplace un cube | `unity-csharp-lab/` |
| Initiation à deux | 12 leçons d'informatique pour débutants, avec quiz et bac à sable HTML | `initiation-duo/` |

Le guide d'utilisation est dans [`docs/GUIDE.md`](docs/GUIDE.md).

## Comment un exercice est vérifié

La vérification (`js/exercise-check.js`) cherche dans le code les éléments que l'exercice demande. Les espaces ne comptent pas, un mot écrit dans un commentaire non plus, et plusieurs écritures peuvent être admises (`score++` ou `score +=`).

**Elle n'exécute pas le code.** Un exercice validé veut dire « rien d'attendu ne manque », pas « ce programme fonctionne » : le site le dit à l'élève et l'invite à tester dans son projet.

## Ajouter un exercice

1. L'écrire dans `js/exercises.js` (`description`, `tasks`, `starter`, `requiredKeywords`, `solution`, `solutionExplanation`).
2. Lui donner un titre et un niveau dans `CATALOG` (`js/exercise-check.js`) : il apparaît alors dans la liste de la page.
3. Lancer `npm test`.

## Plan d'apprentissage conseillé

- **Semaines 1-2, bases** : chapitres 1-2 (Unity), modules 1-2 (web), exercices débutants.
- **Semaines 3-4, intermédiaire** : chapitres 3-5 (Unity), modules 3-4 (web), exercices intermédiaires.
- **Semaines 5-6, avancé** : chapitre 6 (Unity), exercices avancés, mini-projet personnel.

## Données

La progression et le code saisi sont gardés dans le navigateur (`localStorage`, clés `gamedevAcademy`, `duo-progress`, `duo-profile`, `duo-theme`). Rien n'est envoyé. Le bouton 🔄 efface la progression après confirmation.

## Limites connues

- La vérification ne compile ni n'exécute rien (voir plus haut).
- `js/courses.js`, `js/exercise.js`, `js/code-formatter.js` et `css/style.css` sont d'anciennes versions que la page ne charge pas.
- `js/course.js` contient une ancienne liste de modules Python ; la page utilise celle de `js/python-ai.js`.

## Licence

Projet éducatif libre d'utilisation pour l'apprentissage personnel. Éléments tiers et leurs licences : [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
