# Jess Recipes

Application Android pour noter ses recettes, écrites ou dictées, rangées automatiquement par catégorie et par style.

- Le rangement automatique se règle dans `app/src/main/assets/classement.js` (des listes de mots).
- Le découpage de la dictée est dans `app/src/main/assets/dictee.js`.
- Les recettes restent sur le téléphone (`recettes.json`).

Chaque envoi sur la branche `dev` compile l'app et la publie dans la release `dev-build`. L'app lit cette release pour ses mises à jour : le dépôt doit donc être **public**.

Secrets nécessaires (Settings > Secrets and variables > Actions) : `ANDROID_KEYSTORE_BASE64` et `ANDROID_KEY_PASSWORD`.
