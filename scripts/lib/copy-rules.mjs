/**
 * Owner decisions about copy. `unless` is looked for around the match; `pages` limits a rule to matching URLs.
 */
export const copyRules = [
  { pattern: /(?:założon\w*|powstał\w*|rok założenia|działa(?:my)? od|istnieje(?:my)? od|Klima-Kar od)[^.\n]{0,30}\b1989\b/i, say: 'Klima-Kar started in 1999; 1989 is only "początki w chłodnictwie"' },
  { pattern: /\bogrzewacz\w* postojow/i, say: 'write "ogrzewanie postojowe"' },
  { pattern: /jed(?:en|na|no|n\w+) z nieliczn|\bjedyn\w+ (?:serwis|warsztat|firma) (?:w|na)\b|\bbezawaryjn|\bniezawodn|100 ?% (?:skuteczn|pewn)/i, say: 'unprovable comparison or absolute promise; name the equipment and experience instead' },
  { pattern: /odpow\w+[^.\n]{0,40}w ciągu (?:1 dnia|jednego dnia|24 (?:h|godz))/i, say: 'no promised reply time' },
  { pattern: /\bcen\w* orientacyjn/i, say: 'prices are the ones in force: "ceny brutto"' },
  { pattern: /dezynfekcj\w* ultradźwiękow|ultradźwiękami/i, say: 'ultrasound only mists the liquid: "dezynfekcja metodą ultradźwiękową"' },
  { pattern: /(?:TUNAP|parownik|lanc|preparat)[^.\n]{0,80}pod wysokim ciśnieniem|pod wysokim ciśnieniem[^.\n]{0,80}(?:TUNAP|parownik|lanc|preparat)/i, say: 'TUNAP is a spray lance on workshop compressed air' },
  { pattern: /ozonow/i, say: 'ozonowanie is only the one fineprint line on /dezynfekcja/', pages: /^(?!\/dezynfekcja\/$)/ },
  { pattern: /\bR12\b/, unless: /zamiennik|retrofit|przer(?:a|ó)b|przezbr/i, say: 'R12 itself is not offered: "zamiennik R12" or the R12 → R134a retrofit', pages: /^(?!\/cennik\/$)/ },
  { pattern: /R744[^.\n]{0,80}(?:barwnik|\bUV\b)|(?:barwnik\w*|\bUV\b)[^.\n]{0,60}R744/i, unless: /bez barwnika|barwnika (?:UV )?nie |nie (?:doda|stosu|poda|używ)\w+[^.\n]{0,30}barwnik/i, say: 'R744 service has no UV dye' },
  { pattern: /Grota[\s–]+Roweckiego/i, say: 'write "Grota-Roweckiego" with the hyphen' },
  { pattern: /(?:nasz|własn|darmow|bezpłatn|wygodn|duż)\w* parking|parking (?:dla|przy|przed)/i, say: 'no car park claim' },
  { pattern: /(?<!nie )(?<!\w)(?:za)?montujemy[^.\n]{0,30}części (?:klient|powierzon|dostarczon)/i, say: 'only the workshop\'s own parts are fitted' },
  { pattern: /\b(?:naprawiamy|naprawimy|regenerujemy)\s(?:[^.,;:—\n]{0,20}\s)?(?:skraplacz|parownik|chłodnic|zaw(?:ó|o)r)/i, say: 'AC components are replaced, only compressors and hoses are repaired' },
  { pattern: /(?:paliw\w*|spala|zużyw\w*|zużyci\w*)[^.\n]{0,60}\d ?zł/i, say: 'fuel costs in litres, not zł' },
  { pattern: /!/, except: ['Pozwól sobie swobodnie oddychać!'], say: 'no exclamation marks' },
  { pattern: /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u, say: 'no emoji' },
];

const OTHER_WARRANTY = /(\d+)[ -]miesi\w*[^.\n]{0,20}gwarancj|gwarancj\w*[^.\n]{0,20}?(\d+) miesi/gi;

/** Returns the messages of the copy rules that `text` breaks. */
export function copyProblems(text, url = '/') {
  const problems = [];
  for (const { pattern, unless, except = [], pages, say } of copyRules) {
    if (pages && !pages.test(url)) continue;
    const checked = except.reduce((t, known) => t.replaceAll(known, ''), text);
    for (const m of checked.matchAll(new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g'))) {
      const around = checked.slice(Math.max(0, m.index - 160), m.index + m[0].length + 160);
      if (unless?.test(around)) continue;
      const quote = checked.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).replace(/\s+/g, ' ').trim();
      problems.push(`${say} — "…${quote}…"`);
    }
  }
  for (const m of text.matchAll(OTHER_WARRANTY)) {
    if ((m[1] ?? m[2]) !== '24') problems.push(`the warranty is 24 months on everything — "${m[0].replace(/\s+/g, ' ')}"`);
  }
  return problems;
}
