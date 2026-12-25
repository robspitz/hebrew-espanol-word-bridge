export type Kind = "letra" | "palabra" | "frase" | "oración";
export type Usage = { register: string; context: string; avoid: string };
export type Item = { id: string; he: string; tr: string; es: string; kind: Kind; say?: string | undefined; usage?: Usage; /** How the sound is made, for a speaker of Spanish from Spain or Latin America. */ note?: string };
export type Bridge = { title: string; body: string; /** Keep marks when teaching vowels or letter dots. */ alwaysVowels?: boolean; ex?: { he: string; tr: string; es: string }[] };
export type Lesson = { id: string; title: string; emoji: string; intro: string; puente: Bridge; items: Item[]; adult?: boolean };

const L = (p: string, rows: [string, string, string, string?, string?][]): Item[] =>
  rows.map(([he, tr, es, say, note], i) => ({ id: `${p}${i}`, he, tr, es, kind: "letra", say, ...(note ? { note } : {}) }));
const W = (p: string, kind: Kind, rows: [string, string, string][]): Item[] =>
  rows.map(([he, tr, es], i) => ({ id: `${p}${i}`, he, tr, es, kind }));

const SLANG_USAGE: Usage[] = [
  { register: "Informal · no es un insulto", context: "Como «vale» o «genial»: sirve para aceptar un plan entre amigos. Es una expresión de origen árabe muy habitual en el hebreo coloquial israelí.", avoid: "No la uses en una carta formal o una entrevista seria; puede sonar demasiado casual." },
  { register: "Informal · no es un insulto", context: "Como «guay»: expresa aprobación o entusiasmo. Es un préstamo del árabe que se oye en conversaciones cotidianas en Israel.", avoid: "No la uses en un discurso solemne ni como respuesta a una mala noticia: el entusiasmo quedaría fuera de lugar." },
  { register: "Coloquial · depende del tono", context: "Literalmente, «una pena por el tiempo»; con entusiasmo significa «¡increíble!». Como «¡qué pasada!», el contexto decide: también puede expresar que algo no merece el tiempo invertido.", avoid: "No la uses sin contexto para dar instrucciones precisas o valorar algo formalmente: puede entenderse de otra manera." },
  { register: "Insulto · dirigido a una persona", context: "Llama «burro» a alguien: ataca su inteligencia, como en español. «Ya» es una forma de llamar a alguien tomada del árabe. Una broma entre amigos sigue siendo un insulto si el otro no la acepta.", avoid: "No se lo digas a desconocidos, compañeros de trabajo ni a alguien durante una discusión; puede humillar y provocar una pelea." },
  { register: "Insulto fuerte · rechazo directo", context: "Como «¡vete al diablo!», expresa enfado y expulsa al interlocutor. «Azazel» tiene una referencia bíblica; aquí funciona como una expresión de rechazo, no como una despedida. Esta forma se dirige a un hombre.", avoid: "No la uses para despedirte, bromear con alguien que no conoces bien ni resolver un conflicto: resulta hostil." },
  { register: "Vulgar · mierda", context: "Puede nombrar excrementos, soltar frustración o describir algo como «una mierda». Igual que en español, decirlo sobre una situación no tiene el mismo efecto que decirlo de una persona.", avoid: "No la uses en atención al público, en clase o en una reunión formal; dirigida a alguien resulta ofensiva." },
  { register: "Muy vulgar · insulto sexual", context: "Se usa como exclamación de enfado, pero el insulto de origen árabe alude a los genitales de la madre del interlocutor. El equivalente «¡joder!» ayuda a entender su función, no refleja toda su carga ofensiva.", avoid: "No la dirijas a nadie ni la uses con desconocidos, en el trabajo o en una discusión: puede ser mucho más agresiva que un «¡joder!» español." },
];

export const LESSONS: Lesson[] = [
  {
    id: "alefbet-1", title: "Alefbet I", emoji: "א",
    intro: "El hebreo se lee de derecha a izquierda y no tiene mayúsculas. Las vocales se marcan con puntitos (nikud) debajo o encima de las letras; en la vida real casi nunca se escriben, por eso puedes ocultarlas arriba.",
    puente: { alwaysVowels: true, title: "La jota ya es tuya", body: "La ח suena como la jota española de «jamón». Para ti es un sonido de casa; no necesitas aprenderlo. Y ojo con ב: en español «b» y «v» suenan igual, pero en hebreo son dos sonidos de una misma letra: con punto dentro es «b», sin punto es «v».", ex: [{ he: "חַם", tr: "jam", es: "caliente" }, { he: "בַּיִת", tr: "báyit", es: "casa" }] },
    items: L("a", [
      ["א", "álef", "Álef (muda)", "אָלֶף"], ["בּ", "bet", "Bet (b)", "בֵּית"], ["ב", "vet", "Vet (v)", "וֵית", "Una «v» de verdad: apoya los dientes de arriba en el labio de abajo, como una «f» con voz. No es la «b» de «vaca»."],
      ["ג", "guímel", "Guímel (g de «gato»)", "גִּימֶל", "Siempre la «g» de «gato» o «guitarra»; nunca la de «gente»."], ["ד", "dálet", "Dálet (d)", "דָּלֶת", "Una «d» firme, como la de «dos»; nunca la «d» blanda de «nada»."], ["ה", "he", "He (h aspirada)", "הֵא", "Un soplo suave de aire, como el vaho con que empañas un cristal. No es muda como la «h» española; al final de palabra casi no suena."],
      ["ו", "vav", "Vav (v, o, u)", "וָו", "Como consonante es la misma «v» de Vet, con los dientes en el labio. También sirve de vocal: «o» o «u»."], ["ז", "zain", "Zain (zzz, zumbido)", "זַיִן", "Como un zumbido: zzz. Es la «s» de «mismo» o «desde», no la «z» de «zapato»."], ["ח", "jet", "Jet (j española)", "חֵית"],
      ["ט", "tet", "Tet (t)", "טֵית"],
    ]),
  },
  {
    id: "alefbet-2", title: "Alefbet II", emoji: "ל",
    intro: "Cinco letras cambian de forma al final de la palabra (letras «sofit»). Fíjate: ך ם ן ף ץ. Es como si en español la «s» final se escribiera distinta.",
    puente: { alwaysVowels: true, title: "Cinco vocales, como en casa", body: "El hebreo moderno tiene las mismas cinco vocales claras del español: a, e, i, o, u. No hay vocales intermedias que adivinar, así que puedes leer la pronunciación escrita tal cual, con tu oído de siempre. La כ sin punto es otra jota, igual que la ח." },
    items: L("b", [
      ["י", "yud", "Yud (y, i)", "יוּד"], ["כּ", "kaf", "Kaf (k)", "כַּף"], ["כ", "jaf", "Jaf (j)", "כַף"],
      ["ך", "jaf sofit", "Jaf final", "כַף סוֹפִית"], ["ל", "lámed", "Lámed (l)", "לָמֶד"], ["מ", "mem", "Mem (m)", "מֵם"],
      ["ם", "mem sofit", "Mem final", "מֵם סוֹפִית"], ["נ", "nun", "Nun (n)", "נוּן"], ["ן", "nun sofit", "Nun final", "נוּן סוֹפִית"],
    ]),
  },
  {
    id: "alefbet-3", title: "Alefbet III", emoji: "ש",
    intro: "Con esta lección completas el alfabeto: 22 letras más las 5 formas finales. El punto sobre la ש cambia su sonido: a la derecha «sh», a la izquierda «s».",
    puente: { title: "La erre no te delata", body: "La ר israelí suena en la garganta, pero si dices una erre suave española (la de «pero») te entienden perfectamente: muchos israelíes de familia sefardí la dicen así. La צ es «ts», como en «tsunami».", ex: [{ he: "רַק", tr: "rak", es: "solo" }, { he: "צָבָא", tr: "tsavá", es: "ejército" }] },
    items: L("c", [
      ["ס", "sámej", "Sámej (s)", "סָמֶךְ"], ["ע", "áyin", "Áyin (muda)", "עַיִן"], ["פּ", "pe", "Pe (p)", "פֵּא"],
      ["פ", "fe", "Fe (f)", "פֵא"], ["ף", "fe sofit", "Fe final", "פֵא סוֹפִית"], ["צ", "tsadi", "Tsadi (ts)", "צָדִי", "Una «t» y una «s» de golpe, como en «tsunami». No es la «z» española."],
      ["ץ", "tsadi sofit", "Tsadi final", "צָדִי סוֹפִית"], ["ק", "kuf", "Kuf (k)", "קוּף"], ["ר", "resh", "Resh (r suave)", "רֵישׁ", "En Israel suena en la garganta, pero la «r» suave de «pero» se entiende igual de bien. Nunca la «rr» fuerte de «perro»."],
      ["שׁ", "shin", "Shin (sh)", "שִׁין", "Como cuando pides silencio: «shhh»."], ["שׂ", "sin", "Sin (s)", "שִׂין"], ["ת", "tav", "Tav (t)", "תָּו"],
    ]),
  },
  {
    id: "saludos", title: "Saludos", emoji: "👋",
    intro: "«Shalom» significa a la vez «hola», «adiós» y «paz». En hebreo, el «tú» cambia según hables con un hombre o una mujer, igual que en español cambia «cansado/cansada».",
    puente: { title: "El género empieza en el «tú»", body: "En español el género aparece en el adjetivo: «¿estás cansado?» o «¿estás cansada?». En hebreo aparece antes, en el propio «tú» y en lo que cuelga de él: a un hombre «ma shlomjá», a una mujer «ma shlomej». No existe el «usted»: se tutea a todo el mundo.", ex: [{ he: "מָה שְׁלוֹמֵךְ?", tr: "ma shlomej", es: "¿cómo estás? (a una mujer)" }] },
    items: W("s", "palabra", [
      ["שָׁלוֹם", "shalom", "hola / paz"], ["בֹּקֶר טוֹב", "bóker tov", "buenos días"], ["עֶרֶב טוֹב", "érev tov", "buenas tardes"],
      ["לַיְלָה טוֹב", "láila tov", "buenas noches"], ["תּוֹדָה", "todá", "gracias"], ["בְּבַקָּשָׁה", "bevakashá", "por favor / de nada"],
      ["כֵּן", "ken", "sí"], ["לֹא", "lo", "no"], ["לְהִתְרָאוֹת", "lehitraot", "hasta luego"], ["מָה שְׁלוֹמְךָ?", "ma shlomjá", "¿cómo estás? (a un hombre)"],
    ]),
  },
  {
    id: "pronombres", title: "Pronombres", emoji: "🧍",
    intro: "En el presente, el hebreo no usa el verbo «ser/estar»: «yo bien» = «estoy bien». ¡Más fácil que elegir entre ser y estar!",
    puente: { title: "Ser o estar: ninguno", body: "El español distingue «soy» y «estoy»; el hebreo, en presente, no usa ninguno. «Aní po» es «estoy aquí» y «aní Robert» es «soy Robert». A cambio, el pronombre no se puede omitir como en español: sin «aní» no se sabe quién habla.", ex: [{ he: "אֲנִי פֹּה", tr: "aní po", es: "estoy aquí" }] },
    items: W("p", "palabra", [
      ["אֲנִי", "aní", "yo"], ["אַתָּה", "atá", "tú (hombre)"], ["אַתְּ", "at", "tú (mujer)"], ["הוּא", "hu", "él"],
      ["הִיא", "hi", "ella"], ["אֲנַחְנוּ", "anájnu", "nosotros"], ["הֵם", "hem", "ellos"],
    ]),
  },
  {
    id: "numeros", title: "Números", emoji: "🔢",
    intro: "Estos son los números en femenino, la forma que se usa para contar y para la hora. En español escribimos «uno, dos, tres» con tilde solo en «seis»… ¡no, sin tilde! Atento a las tildes al escribir.",
    puente: { title: "Uno, una… y así hasta diez", body: "En español solo «uno/una» cambia de género. En hebreo cambian todos los números del uno al diez. Para contar en voz alta, decir la hora o un teléfono se usa siempre el femenino, que es el que aprendes aquí.", ex: [{ he: "אֶחָד", tr: "ejad", es: "uno (masculino)" }] },
    items: W("n", "palabra", [
      ["אַחַת", "ajat", "uno"], ["שְׁתַּיִם", "shtáyim", "dos"], ["שָׁלוֹשׁ", "shalosh", "tres"], ["אַרְבַּע", "arbá", "cuatro"],
      ["חָמֵשׁ", "jamesh", "cinco"], ["שֵׁשׁ", "shesh", "seis"], ["שֶׁבַע", "sheva", "siete"], ["שְׁמוֹנֶה", "shmoné", "ocho"],
      ["תֵּשַׁע", "tesha", "nueve"], ["עֶשֶׂר", "éser", "diez"],
    ]),
  },
  {
    id: "comida", title: "Comida", emoji: "🥙",
    intro: "«Máyim» (agua) siempre es plural en hebreo, como «las gafas» en español. El artículo «el/la» es solo una letra pegada delante: הַ (ha-).",
    puente: { title: "Un solo artículo para todo", body: "«El, la, los, las» son en hebreo una sola sílaba pegada a la palabra: ha-. «Léjem» es pan y «haléjem» es el pan. No existe «un/una»: «kafé» ya significa «un café». El adjetivo va detrás, igual que en español: «léjem tov», pan bueno.", ex: [{ he: "הַלֶּחֶם", tr: "haléjem", es: "el pan" }, { he: "לֶחֶם טוֹב", tr: "léjem tov", es: "pan bueno" }] },
    items: W("f", "palabra", [
      ["מַיִם", "máyim", "agua"], ["לֶחֶם", "léjem", "pan"], ["קָפֶה", "kafé", "café"], ["חָלָב", "jalav", "leche"],
      ["תַּפּוּחַ", "tapúaj", "manzana"], ["גְּבִינָה", "gviná", "queso"], ["בֵּיצָה", "beitsá", "huevo"], ["יַיִן", "yáyin", "vino"],
    ]),
  },
  {
    id: "verbos", title: "Verbos básicos", emoji: "⚡",
    intro: "En presente, el verbo hebreo no cambia por persona sino por género y número: «aní ojel» (yo como) y «hu ojel» (él come) son iguales. Aquí van en masculino singular.",
    puente: { title: "El verbo se comporta como un adjetivo", body: "En español el verbo cambia con la persona: como, comes, come. En hebreo, en presente, cambia con el género y el número, igual que «cansado, cansada, cansados, cansadas»: ojel, ojélet, ojlim, ojlot. Por eso «yo como» y «él come» son la misma palabra, y por eso hace falta decir siempre el pronombre.", ex: [{ he: "אוֹכֶלֶת", tr: "ojélet", es: "como / come (ella)" }, { he: "אוֹכְלִים", tr: "ojlim", es: "comemos / comen" }] },
    items: W("v", "palabra", [
      ["אוֹכֵל", "ojel", "comer (como)"], ["שׁוֹתֶה", "shoté", "beber (bebo)"], ["הוֹלֵךְ", "holej", "ir (voy)"],
      ["רוֹצֶה", "rotsé", "querer (quiero)"], ["אוֹהֵב", "ohev", "amar (me gusta)"], ["מְדַבֵּר", "medaber", "hablar (hablo)"],
      ["יוֹדֵעַ", "yodéa", "saber (sé)"],
    ]),
  },
  {
    id: "frases", title: "Frases útiles", emoji: "💬",
    intro: "Frases que vas a usar de verdad en Israel. «Yalla» viene del árabe y se oye en todas partes: ¡vamos, venga, dale!",
    puente: { title: "«No hay» en una palabra", body: "«Ein» significa «no hay», y «yesh» significa «hay». Con esas dos palabras se dice también «tener»: «yesh li» es «hay para mí», o sea, «tengo». El orden de las preguntas es el del español: la palabra interrogativa va primero.", ex: [{ he: "יֵשׁ לִי", tr: "yesh li", es: "tengo" }, { he: "אֵין לִי", tr: "ein li", es: "no tengo" }] },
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
    puente: { title: "El mismo orden que en español", body: "Sujeto, verbo, complemento: «aní rotsé kafé» sigue el orden de «yo quiero café». El adjetivo va detrás y concuerda, como en español: «máyim» es plural, así que el agua está «karim», fríos. Lo único que falta es el verbo «estar».", ex: [{ he: "קָפֶה חַם", tr: "kafé jam", es: "café caliente" }] },
    items: W("o", "oración", [
      ["אֲנִי רוֹצֶה קָפֶה", "aní rotsé kafé", "quiero un café"], ["אֲנִי מְדַבֵּר סְפָרַדִּית", "aní medaber sfaradit", "hablo español"],
      ["אֲנִי לוֹמֵד עִבְרִית", "aní lomed ivrit", "estoy aprendiendo hebreo"], ["הַמַּיִם קָרִים", "hamáyim karim", "el agua está fría"],
      ["אֲנַחְנוּ הוֹלְכִים הַבַּיְתָה", "anájnu holjim habáyta", "vamos a casa"], ["הִיא אוֹכֶלֶת לֶחֶם", "hi ojélet léjem", "ella come pan"],
    ]),
  },
  {
    id: "jerga", title: "Jerga y palabrotas", emoji: "🌶️", adult: true,
    intro: "Jerga callejera real. Úsala con cuidado: algunas son muy fuertes. Mucha jerga israelí viene del árabe.",
    puente: { title: "Jerga, confianza y límites", body: "Como en español, no toda la jerga es una palabrota: «sababa» y «ajla» son informales, mientras que otras expresiones insultan directamente. El hebreo coloquial israelí incorpora préstamos del árabe, igual que el español conserva palabras como «ojalá». El tono, la relación y la situación importan, pero la confianza no garantiza que un insulto haga gracia. Aprender a reconocer estas expresiones también es aprender cuándo no decirlas. Practícalas aquí sin dirigirlas a nadie; cada tarjeta explica su registro y sus límites." },
    items: W("j", "frase", [
      ["סַבָּבָּה", "sababa", "¡genial! / vale"], ["אַחְלָה", "ajla", "guay / genial"], ["חֲבָל עַל הַזְּמַן", "javal al hazmán", "¡increíble!"],
      ["יָא חֲמוֹר", "ya jamor", "¡burro! (insulto)"], ["לֵךְ לַעֲזָאזֵל", "lej laazazel", "¡vete al diablo!"],
      ["חָרָא", "jará", "mierda"], ["כּוּס אֶמֶק", "kus emek", "¡joder! (muy vulgar)"],
    ]).map((item, i) => ({ ...item, usage: SLANG_USAGE[i]! })),
  },
];

export const ALL_ITEMS: Item[] = LESSONS.flatMap((l) => l.items);
export const ITEM_BY_ID: Record<string, Item> = Object.fromEntries(ALL_ITEMS.map((i) => [i.id, i]));
export const ADULT_IDS = new Set(LESSONS.filter((l) => l.adult).flatMap((l) => l.items.map((i) => i.id)));

export const stripNiqqud = (s: string) => s.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "");

const isLoneLetter = (s: string) => (s.match(/[\u05D0-\u05EA]/g) ?? []).length === 1;
/**
 * «Sin vocales» for display. A letter shown on its own keeps the dots that make it a different
 * letter: the dagesh of בּ/כּ/פּ and the shin/sin dot. Without them the quiz would teach ב as «Bet».
 */
export const hideVowels = (s: string) => (isLoneLetter(s) ? s.replace(/[\u0591-\u05BB\u05BD\u05BF\u05C0\u05C3-\u05C7]/g, "") : stripNiqqud(s));
