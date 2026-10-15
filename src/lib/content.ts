export type Kind = "letra" | "palabra" | "frase" | "oración";
export type Item = { id: string; he: string; tr: string; es: string; kind: Kind; say?: string | undefined };
export type Lesson = { id: string; title: string; emoji: string; intro: string; items: Item[]; adult?: boolean };

const L = (p: string, rows: [string, string, string, string?][]): Item[] =>
  rows.map(([he, tr, es, say], i) => ({ id: `${p}${i}`, he, tr, es, kind: "letra", say }));
const W = (p: string, kind: Kind, rows: [string, string, string][]): Item[] =>
  rows.map(([he, tr, es], i) => ({ id: `${p}${i}`, he, tr, es, kind }));

export const LESSONS: Lesson[] = [
  {
    id: "alefbet-1", title: "Alefbet I", emoji: "א",
    intro: "El hebreo se lee de derecha a izquierda y no tiene mayúsculas. Las vocales se marcan con puntitos (nikud) debajo o encima de las letras; en la vida real casi nunca se escriben, por eso puedes ocultarlas arriba.",
    items: L("a", [
      ["א", "álef", "Álef (muda)", "אָלֶף"], ["בּ", "bet", "Bet (b)", "בֵּית"], ["ב", "vet", "Vet (v)", "וֵית"],
      ["ג", "guímel", "Guímel (g)", "גִּימֶל"], ["ד", "dálet", "Dálet (d)", "דָּלֶת"], ["ה", "he", "He (h suave)", "הֵא"],
      ["ו", "vav", "Vav (v, o, u)", "וָו"], ["ז", "zain", "Zain (z sonora)", "זַיִן"], ["ח", "jet", "Jet (j española)", "חֵית"],
      ["ט", "tet", "Tet (t)", "טֵית"],
    ]),
  },
  {
    id: "alefbet-2", title: "Alefbet II", emoji: "ל",
    intro: "Cinco letras cambian de forma al final de la palabra (letras «sofit»). Fíjate: ך ם ן ף ץ. Es como si en español la «s» final se escribiera distinta.",
    items: L("b", [
      ["י", "yud", "Yud (y, i)", "יוּד"], ["כּ", "kaf", "Kaf (k)", "כַּף"], ["כ", "jaf", "Jaf (j)", "כַף"],
      ["ך", "jaf sofit", "Jaf final", "כַף סוֹפִית"], ["ל", "lámed", "Lámed (l)", "לָמֶד"], ["מ", "mem", "Mem (m)", "מֵם"],
      ["ם", "mem sofit", "Mem final", "מֵם סוֹפִית"], ["נ", "nun", "Nun (n)", "נוּן"], ["ן", "nun sofit", "Nun final", "נוּן סוֹפִית"],
    ]),
  },
  {
    id: "alefbet-3", title: "Alefbet III", emoji: "ש",
    intro: "Con esta lección completas el alfabeto: 22 letras más las 5 formas finales. El punto sobre la ש cambia su sonido: a la derecha «sh», a la izquierda «s».",
    items: L("c", [
      ["ס", "sámej", "Sámej (s)", "סָמֶךְ"], ["ע", "áyin", "Áyin (muda)", "עַיִן"], ["פּ", "pe", "Pe (p)", "פֵּא"],
      ["פ", "fe", "Fe (f)", "פֵא"], ["ף", "fe sofit", "Fe final", "פֵא סוֹפִית"], ["צ", "tsadi", "Tsadi (ts)", "צָדִי"],
      ["ץ", "tsadi sofit", "Tsadi final", "צָדִי סוֹפִית"], ["ק", "kuf", "Kuf (k)", "קוּף"], ["ר", "resh", "Resh (r gutural)", "רֵישׁ"],
      ["שׁ", "shin", "Shin (sh)", "שִׁין"], ["שׂ", "sin", "Sin (s)", "שִׂין"], ["ת", "tav", "Tav (t)", "תָּו"],
    ]),
  },
  {
    id: "saludos", title: "Saludos", emoji: "👋",
    intro: "«Shalom» significa a la vez «hola», «adiós» y «paz». En hebreo, el «tú» cambia según hables con un hombre o una mujer, igual que en español cambia «cansado/cansada».",
    items: W("s", "palabra", [
      ["שָׁלוֹם", "shalom", "hola / paz"], ["בֹּקֶר טוֹב", "bóker tov", "buenos días"], ["עֶרֶב טוֹב", "érev tov", "buenas tardes"],
      ["לַיְלָה טוֹב", "láila tov", "buenas noches"], ["תּוֹדָה", "todá", "gracias"], ["בְּבַקָּשָׁה", "bevakashá", "por favor / de nada"],
      ["כֵּן", "ken", "sí"], ["לֹא", "lo", "no"], ["לְהִתְרָאוֹת", "lehitraot", "hasta luego"], ["מָה שְׁלוֹמְךָ?", "ma shlomjá", "¿cómo estás? (a un hombre)"],
    ]),
  },
  {
    id: "pronombres", title: "Pronombres", emoji: "🧍",
    intro: "En el presente, el hebreo no usa el verbo «ser/estar»: «yo bien» = «estoy bien». ¡Más fácil que elegir entre ser y estar!",
    items: W("p", "palabra", [
      ["אֲנִי", "aní", "yo"], ["אַתָּה", "atá", "tú (hombre)"], ["אַתְּ", "at", "tú (mujer)"], ["הוּא", "hu", "él"],
      ["הִיא", "hi", "ella"], ["אֲנַחְנוּ", "anájnu", "nosotros"], ["הֵם", "hem", "ellos"],
    ]),
  },
  {
    id: "numeros", title: "Números", emoji: "🔢",
    intro: "Estos son los números en femenino, la forma que se usa para contar y para la hora. En español escribimos «uno, dos, tres» con tilde solo en «seis»… ¡no, sin tilde! Atento a las tildes al escribir.",
    items: W("n", "palabra", [
      ["אַחַת", "ajat", "uno"], ["שְׁתַּיִם", "shtáyim", "dos"], ["שָׁלוֹשׁ", "shalosh", "tres"], ["אַרְבַּע", "arbá", "cuatro"],
      ["חָמֵשׁ", "jamesh", "cinco"], ["שֵׁשׁ", "shesh", "seis"], ["שֶׁבַע", "sheva", "siete"], ["שְׁמוֹנֶה", "shmoné", "ocho"],
      ["תֵּשַׁע", "tesha", "nueve"], ["עֶשֶׂר", "éser", "diez"],
    ]),
  },
  {
    id: "comida", title: "Comida", emoji: "🥙",
    intro: "«Máyim» (agua) siempre es plural en hebreo, como «las gafas» en español. El artículo «el/la» es solo una letra pegada delante: הַ (ha-).",
    items: W("f", "palabra", [
      ["מַיִם", "máyim", "agua"], ["לֶחֶם", "léjem", "pan"], ["קָפֶה", "kafé", "café"], ["חָלָב", "jalav", "leche"],
      ["תַּפּוּחַ", "tapúaj", "manzana"], ["גְּבִינָה", "gviná", "queso"], ["בֵּיצָה", "beitsá", "huevo"], ["יַיִן", "yáyin", "vino"],
    ]),
  },
  {
    id: "verbos", title: "Verbos básicos", emoji: "⚡",
    intro: "En presente, el verbo hebreo no cambia por persona sino por género y número: «aní ojel» (yo como) y «hu ojel» (él come) son iguales. Aquí van en masculino singular.",
    items: W("v", "palabra", [
      ["אוֹכֵל", "ojel", "comer (como)"], ["שׁוֹתֶה", "shoté", "beber (bebo)"], ["הוֹלֵךְ", "holej", "ir (voy)"],
      ["רוֹצֶה", "rotsé", "querer (quiero)"], ["אוֹהֵב", "ohev", "amar (me gusta)"], ["מְדַבֵּר", "medaber", "hablar (hablo)"],
      ["יוֹדֵעַ", "yodéa", "saber (sé)"],
    ]),
  },
  {
    id: "frases", title: "Frases útiles", emoji: "💬",
    intro: "Frases que vas a usar de verdad en Israel. «Yalla» viene del árabe y se oye en todas partes: ¡vamos, venga, dale!",
    items: W("h", "frase", [
      ["אֵיפֹה הַשֵּׁרוּתִים?", "eifó hasherutim", "¿dónde está el baño?"], ["כַּמָּה זֶה עוֹלֶה?", "kamá ze olé", "¿cuánto cuesta?"],
      ["אֲנִי לֹא מֵבִין", "aní lo mevín", "no entiendo"], ["סְלִיחָה", "slijá", "perdón / disculpa"],
      ["אֵין בְּעָיָה", "ein beayá", "no hay problema"], ["מָה נִשְׁמָע?", "ma nishmá", "¿qué tal?"],
      ["יַאללָה", "yala", "¡vamos!"], ["בְּתֵאָבוֹן", "betéavon", "¡buen provecho!"],
    ]),
  },
  {
    id: "oraciones", title: "Primeras oraciones", emoji: "🧩",
    intro: "Ahora juntamos todo. Recuerda: sin verbo «ser» en presente y el adjetivo va después del sustantivo, como en español.",
    items: W("o", "oración", [
      ["אֲנִי רוֹצֶה קָפֶה", "aní rotsé kafé", "quiero un café"], ["אֲנִי מְדַבֵּר סְפָרַדִּית", "aní medaber sfaradit", "hablo español"],
      ["אֲנִי לוֹמֵד עִבְרִית", "aní lomed ivrit", "estoy aprendiendo hebreo"], ["הַמַּיִם קָרִים", "hamáyim karim", "el agua está fría"],
      ["אֲנַחְנוּ הוֹלְכִים הַבַּיְתָה", "anájnu holjim habáyta", "vamos a casa"], ["הִיא אוֹכֶלֶת לֶחֶם", "hi ojélet léjem", "ella come pan"],
    ]),
  },
  {
    id: "jerga", title: "Jerga y palabrotas", emoji: "🌶️", adult: true,
    intro: "Jerga callejera real. Úsala con cuidado: algunas son muy fuertes. Mucha jerga israelí viene del árabe.",
    items: W("j", "frase", [
      ["סַבָּבָּה", "sababa", "¡genial! / vale"], ["אַחְלָה", "ajla", "guay / genial"], ["חֲבָל עַל הַזְּמַן", "javal al hazmán", "¡increíble!"],
      ["יָא חֲמוֹר", "ya jamor", "¡burro! (insulto)"], ["לֵךְ לַעֲזָאזֵל", "lej laazazel", "¡vete al diablo!"],
      ["חָרָא", "jará", "mierda"], ["כּוּס אֶמֶק", "kus emek", "¡joder! (muy vulgar)"],
    ]),
  },
];

export const ALL_ITEMS: Item[] = LESSONS.flatMap((l) => l.items);
export const ITEM_BY_ID: Record<string, Item> = Object.fromEntries(ALL_ITEMS.map((i) => [i.id, i]));
export const ADULT_IDS = new Set(LESSONS.filter((l) => l.adult).flatMap((l) => l.items.map((i) => i.id)));

export const stripNiqqud = (s: string) => s.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "");
