# Notices de dépendances

- `web-llm-0.2.89.mjs` : `@mlc-ai/web-llm` 0.2.89, licence Apache-2.0. Texte complet dans `LICENSE.web-llm.txt`.
- `transformers-3.8.1.mjs` : `@huggingface/transformers` 3.8.1, licence Apache-2.0. Texte complet dans `LICENSE.transformers-js.txt`.
- `onnxruntime-common-1.22.0.mjs`, `onnxruntime-web-1.22.0.mjs` et les deux fichiers `ort-wasm-simd-threaded.*` : ONNX Runtime Web 1.22.0-dev.20250409-89f8206ba4, licence MIT. Texte dans `LICENSE.onnxruntime.txt`.

Les URL npm d’origine sont épinglées dans l’historique de SharkGPT et dans le commentaire d’en-tête du module WebLLM. Les poids du modèle de secours sont distribués séparément par `onnx-community/SmolLM2-135M-Instruct-ONNX` sur Hugging Face et ne sont pas inclus dans ce dépôt.

- diffusers-0.9.3.mjs contient @aislamov/diffusers.js (MIT), @aislamov/onnxruntime-web64 (MIT), @xenova/transformers (Apache-2.0), @huggingface/hub (MIT), idb (ISC), seedrandom (MIT) et leurs dépendances. Les licences fournies par les paquets sont dans licenses-diffusion/. Le moteur est chargé uniquement à la demande.
