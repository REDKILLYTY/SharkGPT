import { env, pipeline } from '../assets/vendor/transformers-3.8.1.mjs';

const status = document.querySelector('#status');
const progress = document.querySelector('#progress');
const resultNode = document.querySelector('#result');
const revision = 'b8a5c0f183b78c55955a5364f610c36668b5e681';
const model = 'onnx-community/SmolLM2-135M-Instruct-ONNX';

try {
  env.useBrowserCache = true;
  env.allowRemoteModels = true;
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.proxy = false;
  env.backends.onnx.wasm.wasmPaths = {
    mjs: new URL('../assets/vendor/ort-wasm-simd-threaded.mjs', document.baseURI).href,
    wasm: new URL('../assets/vendor/ort-wasm-simd-threaded.wasm', document.baseURI).href,
  };
  const generator = await pipeline('text-generation', model, {
    revision,
    dtype: 'q4',
    device: 'wasm',
    progress_callback: (item) => {
      if (item?.status === 'progress' && Number.isFinite(item.progress)) {
        progress.value = Math.max(0, Math.min(100, item.progress));
        status.textContent = `${item.file || 'Téléchargement du modèle'} · ${Math.round(item.progress)} %`;
      } else if (item?.status === 'done') {
        status.textContent = `Fichier chargé · ${item.file || ''}`;
      }
    },
  });
  status.textContent = 'Modèle CPU prêt · génération en cours';
  const prompt = await generator.tokenizer.apply_chat_template([
    { role: 'system', content: 'Réponds en français et en une phrase.' },
    { role: 'user', content: 'À quoi sert un modèle de langage ?' },
  ], { tokenize: false, add_generation_prompt: true });
  const generated = await generator(prompt, { max_new_tokens: 32, do_sample: false, return_full_text: false });
  const answer = generated?.[0]?.generated_text?.trim() || 'Aucune réponse retournée.';
  const ids = generator.tokenizer(answer, { add_special_tokens: false })?.input_ids;
  const tokens = Number(ids?.size ?? ids?.data?.length ?? ids?.length ?? 0);
  resultNode.textContent = `${answer}\n\nTokens de sortie : ${tokens || 'non fournis par le tokenizer'}`;
  status.textContent = 'SUCCÈS · génération exécutée avec ONNX WebAssembly sur processeur.';
  try { await generator.model?.dispose?.(); } catch { /* Fin de test. */ }
} catch (error) {
  status.textContent = `ÉCHEC · ${error?.message || error}`;
  console.error(error);
}
