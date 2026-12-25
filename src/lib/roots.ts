import { stripNiqqud, type Item } from "./content";

export type Root = { root: string; note: string; rel: { he: string; tr: string; es: string } };

const R = (root: string, note: string, he: string, tr: string, es: string): Root => ({ root, note, rel: { he, tr, es } });

/** Keyed by the word or phrase without vowel marks or punctuation. */
export const ROOTS: Record<string, Root> = {
  "שלום": R("שלם", "La raíz de «estar completo, en paz». Saludar es desear que el otro esté entero.", "שָׁלֵם", "shalem", "completo, entero"),
  "מה שלומך": R("שלם", "Literalmente «¿cuál es tu paz?»: la misma raíz de shalom.", "שָׁלוֹם", "shalom", "paz / hola"),
  "בקר טוב": R("טוב", "La raíz de «ser bueno». Aparece en todos los saludos del día.", "טוֹבָה", "tová", "buena / un favor"),
  "תודה": R("ידה", "La raíz de «agradecer, reconocer». La י se esconde, pero ד y ה siguen ahí.", "מוֹדֶה", "modé", "agradezco"),
  "בבקשה": R("בקש", "La raíz de «pedir, buscar»: «por favor» es literalmente «en petición».", "מְבַקֵּשׁ", "mevakesh", "pido"),
  "להתראות": R("ראה", "La raíz de «ver»: es exactamente «¡nos vemos!».", "רוֹאֶה", "roé", "veo"),
  "שלוש": R("שלש", "La raíz del tres: de ella salen treinta, tercero y triángulo.", "שְׁלוֹשִׁים", "shloshim", "treinta"),
  "חמש": R("חמש", "La raíz del cinco, como «quinto» y «cincuenta» en español.", "חֲמִישִׁי", "jamishí", "quinto / jueves"),
  "שבע": R("שבע", "La raíz del siete: una semana son «siete» días.", "שָׁבוּעַ", "shavúa", "semana"),
  "עשר": R("עשר", "La raíz del diez.", "עֶשְׂרִים", "esrim", "veinte"),
  "לחם": R("לחם", "La raíz del pan. La conoces de un nombre de ciudad: Belén es «casa del pan».", "בֵּית לֶחֶם", "Beit Léjem", "Belén"),
  "חלב": R("חלב", "La raíz de la leche, igual que «lácteo» sale de «leche».", "חֲלָבִי", "jalaví", "lácteo"),
  "אוכל": R("אכל", "La raíz de «comer».", "אֹכֶל", "ójel", "comida"),
  "שותה": R("שתה", "La raíz de «beber».", "מִשְׁתֶּה", "mishté", "banquete"),
  "הולך": R("הלך", "La raíz de «andar, ir».", "הֲלִיכָה", "halijá", "caminata"),
  "רוצה": R("רצה", "La raíz de «querer».", "רָצוֹן", "ratsón", "voluntad, deseo"),
  "אוהב": R("אהב", "La raíz de «amar».", "אַהֲבָה", "ahavá", "amor"),
  "מדבר": R("דבר", "La raíz de «hablar»: una «cosa» es algo de lo que se habla.", "דָּבָר", "davar", "cosa / palabra"),
  "יודע": R("ידע", "La raíz de «saber».", "יֶדַע", "yeda", "conocimiento"),
  "איפה השרותים": R("שרת", "La raíz de «servir»: igual que en español decimos «los servicios».", "שֵׁרוּת", "sherut", "servicio"),
  "כמה זה עולה": R("עלה", "La raíz de «subir»: el precio «sube a» tanto.", "עֲלִיָּה", "aliyá", "subida / emigrar a Israel"),
  "אני לא מבין": R("בין", "La raíz de «entender, distinguir».", "בִּינָה", "biná", "entendimiento"),
  "סליחה": R("סלח", "La raíz de «perdonar».", "סוֹלֵחַ", "soléaj", "perdono"),
  "מה נשמע": R("שמע", "La raíz de «oír»: literalmente «¿qué se oye?».", "שׁוֹמֵעַ", "shoméa", "oigo"),
  "אני רוצה קפה": R("רצה", "La raíz de «querer».", "רָצוֹן", "ratsón", "voluntad, deseo"),
  "אני מדבר ספרדית": R("דבר", "La raíz de «hablar».", "דָּבָר", "davar", "cosa / palabra"),
  "אני לומד עברית": R("למד", "La raíz de «aprender»: el alumno es «el que aprende».", "תַּלְמִיד", "talmid", "alumno"),
  "המים קרים": R("קרר", "La raíz de «enfriar».", "קַר", "kar", "frío"),
  "אנחנו הולכים הביתה": R("הלך", "La raíz de «andar, ir», aquí en plural.", "הֲלִיכָה", "halijá", "caminata"),
  "היא אוכלת לחם": R("אכל", "La raíz de «comer», aquí en femenino.", "אֹכֶל", "ójel", "comida"),
};

export const rootKey = (he: string) => stripNiqqud(he).replace(/[^\u05D0-\u05EA ]/g, "").trim();
export const rootFor = (item: Item): Root | undefined => ROOTS[rootKey(item.he)];

const FINALS: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
const base = (c: string) => FINALS[c] ?? c;

/** Marks the root letters inside the word of the phrase that carries the root. */
export function highlightRoot(he: string, root: string): { ch: string; hit: boolean }[][] {
  const words = rootKey(he).split(" ").filter(Boolean);
  const marks = words.map((w) => {
    const hits = new Set<number>();
    let from = 0;
    for (const r of root) {
      const at = [...w].findIndex((c, i) => i >= from && base(c) === base(r));
      if (at >= 0) { hits.add(at); from = at + 1; }
    }
    return hits;
  });
  let best = 0;
  marks.forEach((m, i) => { if (m.size > (marks[best]?.size ?? 0)) best = i; });
  return words.map((w, wi) => [...w].map((ch, i) => ({ ch, hit: wi === best && !!marks[wi]?.has(i) })));
}
