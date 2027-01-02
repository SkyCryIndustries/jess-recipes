# Jess Recipes

Application Android pour noter ses recettes, écrites ou dictées, rangées automatiquement par catégorie et par style.

- Le rangement automatique se règle dans `app/src/main/assets/classement.js` (des listes de mots).
- Le découpage de la dictée est dans `app/src/main/assets/dictee.js`.
- La lecture d'une description de vidéo ou d'une feuille est dans `lecture.js`, les idées d'ingrédients dans `idees.js`.
- L'assemblage de la description et des paroles, et le résumé des étapes, sont dans `resume.js` ; les dessins des couvertures dans `dessins.js`.
- L'écoute d'une vidéo se fait sur le téléphone : `Speech.java` et `app/src/main/cpp` (whisper.cpp ; `silero-vad.bin` repère la voix et ignore la musique).
- L'IA facultative (Gemma 4 E2B, 2,6 Go, téléchargée depuis les réglages) tourne sur le téléphone, dans un processus à part : `Brain.java` et `BrainService.java`. Sa consigne et le contrôle de ses réponses sont dans `resume.js`. Garder ensemble la version de `litertlm-android` et celle du fichier de l'IA : une version récente de l'un refuse l'autre.
- Les recettes restent sur le téléphone (`recettes.json`).

Chaque envoi sur la branche `dev` compile l'app et la publie dans la release `dev-build`. L'app lit cette release pour ses mises à jour : le dépôt doit donc être **public**.

Secrets nécessaires (Settings > Secrets and variables > Actions) : `ANDROID_KEYSTORE_BASE64` et `ANDROID_KEY_PASSWORD`.

Composants utilisés : [whisper.cpp](https://github.com/ggml-org/whisper.cpp) (MIT), [Silero VAD](https://github.com/snakers4/silero-vad) (MIT), modèle Whisper d'OpenAI (MIT, téléchargé à la première écoute).
[LiteRT-LM](https://github.com/google-ai-edge/LiteRT-LM) et [Gemma 4](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm) de Google (Apache 2.0).
