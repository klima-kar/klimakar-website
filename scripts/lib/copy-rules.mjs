/**
 * Owner decisions about copy, checked sentence by sentence. `unless` names wording that makes the sentence right,
 * `questions: false` lets a customer's question through, `pages` limits a rule to matching URLs.
 */
export const copyRules = [
  { pattern: /(?:założon\p{L}*|powstał\p{L}*|rok założenia|(?:działa|istnieje)(?:my)? od|Klima-Kar od).{0,30}1989|od 1989 (?:roku |r\. )?(?:działa|istnieje|jest)/iu, say: 'Klima-Kar started in 1999; 1989 is only "początki w chłodnictwie"' },
  { pattern: /(?<!\p{L})ogrzewacz\p{L}* postojow/iu, say: 'write "ogrzewanie postojowe"' },
  { pattern: /z nieliczn|(?<!\p{L})jedyn\p{L}* (?:\p{L}+ )?(?:serwis|warsztat|firm)\p{L}* (?:we?|na)(?!\p{L})|bezawaryjn|niezawodn|100 ?% (?:skuteczn|pewn)/iu, say: 'unprovable comparison or absolute promise; name the equipment and experience instead' },
  { pattern: /odpow\p{L}*.{0,40}w ciągu (?:(?:1|jednego) dnia|24 ?(?:h|godz))/iu, say: 'no promised reply time' },
  { pattern: /(?<!\p{L})cen\p{L}* orientacyjn|orientacyjn\p{L}* cen/iu, say: 'prices are the ones in force: "ceny brutto"' },
  { pattern: /dezynfekcj\p{L}* (?:chemiczn\p{L}* )?ultradźwiękow|(?<!metodą )ultradźwiękow\p{L}* dezynfekcj|ultradźwiękami/iu, say: 'ultrasound only mists the liquid: "dezynfekcja metodą ultradźwiękową"' },
  { pattern: /(?:TUNAP|parownik|lanc|preparat)[^,;:]{0,80}pod wysokim ciśnieniem|pod wysokim ciśnieniem[^,;:]{0,80}(?:TUNAP|parownik|lanc|preparat)/iu, say: 'TUNAP is a spray lance on workshop compressed air' },
  { pattern: /(?<!\p{L})ozon(?:ow|uj|em(?!\p{L}))/iu, pages: /^(?!\/dezynfekcja\/$)/, say: 'ozonowanie is only the one fineprint line on /dezynfekcja/' },
  { pattern: /\bR12\b/u, unless: /zamiennik|retrofit|przer[aoó]b|przezbr|konwersj|→ ?R134a/iu, questions: false, pages: /^(?!\/cennik\/$)/, say: 'R12 itself is not offered: "zamiennik R12" or the R12 → R134a retrofit' },
  { pattern: /R744.{0,80}(?:barwnik|\bUV\b)|(?:barwnik|\bUV\b).{0,60}R744/iu, unless: /bez barwnika|nie (?:ma|doda|stosu|poda|używ|wymaga)|R744 nie/iu, questions: false, say: 'R744 service has no UV dye' },
  { pattern: /Grota[\s–—‑]+Roweckiego/iu, say: 'write "Grota-Roweckiego" with the hyphen' },
  { pattern: /(?:nasz|własn|darmow|bezpłatn|wygodn|duż)\p{L}* parking|parking\p{L}* (?:jest|dla|przy|przed)|jest parking/iu, say: 'no car park claim' },
  { pattern: /(?<!nie )(?<!\p{L})(?:za)?montujemy .{0,30}(?:części (?:klient|powierzon|dostarczon)|(?:powierzon|dostarczon)\p{L}* części)/iu, say: 'only the workshop\'s own parts are fitted' },
  { pattern: /(?<!nie )(?<!\p{L})(?:naprawiamy|naprawimy|regenerujemy|oferujemy (?:naprawę|regenerację))\s(?:[^,;:—]{0,20}\s)?(?:skraplacz|parownik|chłodnic(?!tw)|zaw[oó]r\p{L}* rozpręż)/iu, say: 'AC components are replaced, only compressors and hoses are repaired' },
  { pattern: /(?:zużyw|zużyci|spala)\p{L}*.{0,60}\d ?zł(?!\p{L})/iu, say: 'fuel costs in litres, not zł' },
  { pattern: /(?<![\p{L}\d])(?!24[ -])\d+[ -]mies\p{L}*\.? gwarancj|gwarancj\p{L}* (?:na |przez |wynosi )?(?!24[ -])\d+[ -]mies|(?<!\p{L})rok gwarancji/iu, say: 'the warranty is 24 months on everything' },
  { pattern: /!/u, unless: /Pozwól sobie swobodnie oddychać!/u, say: 'no exclamation marks' },
  { pattern: /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u, say: 'no emoji' },
];

const SENTENCE_END = /(?<=[.!?])(?<!(?:^|[^\p{L}])(?:ok|r|ul|mies|godz|tel|kom|np|in|tzw|itp|min|maks)\.)\s+|\n+/u;

/** Returns the messages of the copy rules that `text` breaks. */
export function copyProblems(text, url = '/') {
  const problems = [];
  for (const sentence of text.split(SENTENCE_END)) {
    for (const { pattern, unless, questions = true, pages, say } of copyRules) {
      if (pages && !pages.test(url)) continue;
      if (!pattern.test(sentence) || unless?.test(sentence) || (!questions && sentence.trim().endsWith('?'))) continue;
      problems.push(`${say} — "${sentence.trim().slice(0, 160)}"`);
    }
  }
  return problems;
}
