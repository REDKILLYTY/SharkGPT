'use strict';
// Shared, local answer policy. No remote search is claimed or executed.
globalThis.SharkWebAnswers = Object.freeze({
 policy(question) {
  const text=String(question).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const creative=/\b(invente|imagine|fiction|histoire|poeme|blague)\b/.test(text);
  const quantity=/\b(combien|population|nombre|recensement|statistique|taux|prix|cours|pourcentage)\b/.test(text);
  const external=/\b(terre|monde|mondial|mondiale|planete|actuellement|aujourd.hui|en ce moment|france|europe|pays)\b/.test(text);
  return {creative,unverifiedStatistic:!creative&&quantity&&external,temperature:creative?0.65:0.15};
 },
 text(result) {
  const output=result?.[0]?.generated_text;
  if(typeof output==='string')return output.trim();
  if(Array.isArray(output))return String([...output].reverse().find(x=>x.role==='assistant')?.content||'').trim();
  return '';
 },
 system:'Tu es SharkGPT, un petit modele local. Reponds brievement en francais a la question exacte. Ne fabrique ni chiffre, ni source, ni fait. Distingue une estimation de faits verifies. Si tu ne sais pas, dis-le simplement. Tu ne consultes pas Internet. Pour le code, explique les hypotheses. Pour la fiction demandee, tu peux inventer.'
});
