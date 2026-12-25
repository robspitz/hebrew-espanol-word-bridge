import { LESSONS } from "./content";

/**
 * English help layer. Spanish stays the teaching language; these lines only appear, smaller and
 * muted, beneath the Spanish when the learner switches «EN» on. Lookups are by the Spanish text.
 */
type LessonEn = {
  title: string;
  intro: string;
  puente: { title: string; body: string; ex?: string[] };
  /** One meaning per item, in lesson order. */
  items: string[];
  /** Sound tips, by item position. */
  notes?: Record<number, string>;
  usage?: { register: string; context: string; avoid: string }[];
};

export const LESSON_EN: Record<string, LessonEn> = {
  "alefbet-1": {
    title: "Alphabet I",
    intro: "Hebrew reads right to left and has no capital letters. Vowels are small dots (nikud) under or over the letters; in real life they are rarely written, so you can hide them with the switch above.",
    puente: {
      title: "The Spanish “j” is already yours",
      body: "ח sounds like the Spanish “j” in “jamón” (the “ch” in “loch”). A Spanish speaker already makes this sound, so there is nothing new to learn. Watch ב, though: in Spanish “b” and “v” sound the same, but in Hebrew they are two sounds of one letter. With a dot inside it is “b”; without it, “v”.",
      ex: ["hot", "house"],
    },
    items: ["Alef (silent)", "Bet (b)", "Vet (v)", "Gimel (hard g, as in “go”)", "Dalet (d)", "He (breathy h)", "Vav (v, o, u)", "Zayin (zzz, a buzz)", "Chet (Spanish j, like “loch”)", "Tet (t)"],
    notes: {
      2: "A real “v”: top teeth on the lower lip, like an “f” with voice. Not the Spanish “v” of “vaca”, which sounds like “b”.",
      3: "Always the hard “g” of “go” or “guitar”; never the “g” of “gem”.",
      4: "A firm “d”, as in “dog”; never the soft Spanish “d” of “nada”.",
      5: "A soft puff of air, like fogging up a window: the English “h”. It is not silent like the Spanish “h”, though at the end of a word you barely hear it.",
      6: "As a consonant it is the same “v” as Vet, teeth on the lip. It also works as a vowel: “o” or “u”.",
      7: "A buzz: zzz, like the “z” in “zoo”. Not the Spanish “z” of “zapato”.",
    },
  },
  "alefbet-2": {
    title: "Alphabet II",
    intro: "Five letters change shape at the end of a word (“sofit” letters): ך ם ן ף ץ. Imagine a final “s” having its own shape.",
    puente: {
      title: "Five vowels, just like Spanish",
      body: "Modern Hebrew has the same five clear vowels as Spanish: a, e, i, o, u. There are no in-between vowels to guess, so read the written pronunciation exactly as you would read Spanish. כ without a dot is another “j” sound, the same as ח.",
    },
    items: ["Yod (y, i)", "Kaf (k)", "Chaf (Spanish j)", "Final Chaf", "Lamed (l)", "Mem (m)", "Final Mem", "Nun (n)", "Final Nun"],
  },
  "alefbet-3": {
    title: "Alphabet III",
    intro: "This lesson completes the alphabet: 22 letters plus the 5 final forms. The dot on ש changes its sound: on the right it is “sh”, on the left “s”.",
    puente: {
      title: "Your “r” won't give you away",
      body: "The Israeli ר is made in the throat, but a soft Spanish “r” (as in “pero”) is understood perfectly: many Israelis from Sephardi families say it that way. צ is “ts”, as in “tsunami”.",
      ex: ["only", "army"],
    },
    items: ["Samech (s)", "Ayin (silent)", "Pe (p)", "Fe (f)", "Final Fe", "Tsadi (ts)", "Final Tsadi", "Qof (k)", "Resh (soft r)", "Shin (sh)", "Sin (s)", "Tav (t)"],
    notes: {
      5: "A “t” and an “s” in one go, as in “tsunami”. Not the Spanish “z”.",
      8: "In Israel it is made in the throat, but the soft Spanish “r” of “pero” is understood just as well. Never the rolled “rr” of “perro”.",
      9: "Like asking for quiet: “shhh”.",
    },
  },
  saludos: {
    title: "Greetings",
    intro: "“Shalom” means hello, goodbye and peace all at once. In Hebrew, “you” changes depending on whether you speak to a man or a woman, much as Spanish changes “cansado/cansada”.",
    puente: {
      title: "Gender starts with “you”",
      body: "In Spanish, gender shows up in the adjective: “¿estás cansado?” or “¿estás cansada?”. In Hebrew it shows up earlier, in the word “you” and what hangs off it: “ma shlomjá” to a man, “ma shlomej” to a woman. There is no formal “usted”: everyone gets the informal “you”.",
      ex: ["how are you? (to a woman)"],
    },
    items: ["hello / peace", "good morning", "good evening", "good night", "thank you", "please / you're welcome", "yes", "no", "see you later", "how are you? (to a man)"],
  },
  pronombres: {
    title: "Pronouns",
    intro: "In the present tense Hebrew has no verb “to be”: “I good” = “I am fine”. No choosing between Spanish “ser” and “estar”!",
    puente: {
      title: "Ser or estar: neither",
      body: "Spanish separates “soy” and “estoy”; Hebrew, in the present, uses neither. “Aní po” is “I am here” and “aní Robert” is “I am Robert”. In return, you cannot drop the pronoun as Spanish does: without “aní” nobody knows who is speaking.",
      ex: ["I am here"],
    },
    items: ["I", "you (to a man)", "you (to a woman)", "he", "she", "we", "they"],
  },
  numeros: {
    title: "Numbers",
    intro: "These are the feminine numbers, the form used for counting and telling the time. When you type the Spanish answers, watch the accent marks: none of these numbers has one, not even “seis”.",
    puente: {
      title: "Uno, una… and so on up to ten",
      body: "In Spanish only “uno/una” changes with gender. In Hebrew every number from one to ten does. For counting aloud, telling the time or giving a phone number you always use the feminine, which is the one you learn here.",
      ex: ["one (masculine)"],
    },
    items: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  },
  comida: {
    title: "Food",
    intro: "“Máyim” (water) is always plural in Hebrew, like “glasses” in English. “The” is a single letter stuck to the front of the word: הַ (ha-).",
    puente: {
      title: "One article for everything",
      body: "“The” (Spanish el, la, los, las) is a single syllable attached to the word: ha-. “Léjem” is bread and “haléjem” is the bread. There is no “a/an”: “kafé” already means “a coffee”. The adjective comes after the noun, as in Spanish: “léjem tov”, good bread.",
      ex: ["the bread", "good bread"],
    },
    items: ["water", "bread", "coffee", "milk", "apple", "cheese", "egg", "wine"],
  },
  verbos: {
    title: "Basic verbs",
    intro: "In the present tense a Hebrew verb changes with gender and number, not with person: “aní ojel” (I eat) and “hu ojel” (he eats) are the same. Here they are in the masculine singular.",
    puente: {
      title: "The verb behaves like an adjective",
      body: "In Spanish the verb changes with the person: como, comes, come. In Hebrew, in the present, it changes with gender and number, like “cansado, cansada, cansados, cansadas”: ojel, ojélet, ojlim, ojlot. That is why “I eat” and “he eats” are the same word, and why you always need to say the pronoun.",
      ex: ["I eat / she eats (feminine)", "we eat / they eat"],
    },
    items: ["to eat (I eat)", "to drink (I drink)", "to go (I go)", "to want (I want)", "to love (I like)", "to speak (I speak)", "to know (I know)"],
  },
  frases: {
    title: "Useful phrases",
    intro: "Phrases you will really use in Israel. “Yalla” comes from Arabic and you hear it everywhere: let's go, come on!",
    puente: {
      title: "“There isn't” in one word",
      body: "“Ein” means “there isn't” and “yesh” means “there is”. Those two words also give you “to have”: “yesh li” is “there is for me”, in other words “I have”. Questions are ordered as in Spanish: the question word comes first.",
      ex: ["I have", "I don't have"],
    },
    items: ["where is the bathroom?", "how much is it?", "I don't understand", "sorry / excuse me", "no problem", "how's it going?", "let's go!", "enjoy your meal!"],
  },
  oraciones: {
    title: "First sentences",
    intro: "Now we put it all together. Remember: no verb “to be” in the present, and the adjective comes after the noun, as in Spanish.",
    puente: {
      title: "The same word order as Spanish",
      body: "Subject, verb, object: “aní rotsé kafé” follows the order of “I want coffee”. The adjective comes after the noun and agrees with it, as in Spanish: “máyim” is plural, so the water is “karim”, cold in the plural. The only thing missing is the verb “to be”.",
      ex: ["hot coffee"],
    },
    items: ["I want a coffee", "I speak Spanish", "I am learning Hebrew", "the water is cold", "we are going home", "she eats bread"],
  },
  jerga: {
    title: "Slang and swear words",
    intro: "Real street slang. Use it with care: some of it is very strong. A lot of Israeli slang comes from Arabic.",
    puente: {
      title: "Slang, closeness and limits",
      body: "As in Spanish, not all slang is swearing: “sababa” and “ajla” are just informal, while other expressions are direct insults. Everyday Israeli Hebrew borrows from Arabic, just as Spanish keeps words like “ojalá”. Tone, relationship and situation matter, but being close to someone does not guarantee that an insult will be funny. Learning to recognize these expressions also means learning when not to say them. Practice them here without aiming them at anyone; each card explains its register and its limits.",
    },
    items: ["great! / OK", "cool / great", "amazing!", "you donkey! (insult)", "go to hell!", "shit", "fuck! (very vulgar)"],
    usage: [
      { register: "Informal · not an insult", context: "Like “OK” or “great”: a way to agree to a plan among friends. It comes from Arabic and is very common in everyday Israeli Hebrew.", avoid: "Skip it in a formal letter or a serious interview; it can sound too casual." },
      { register: "Informal · not an insult", context: "Like “cool”: it shows approval or enthusiasm. A loan from Arabic heard in everyday conversation in Israel.", avoid: "Don't use it in a solemn speech or in reply to bad news: the enthusiasm would be out of place." },
      { register: "Colloquial · depends on tone", context: "Literally “a waste of time”; said with enthusiasm it means “amazing!”. Context decides: it can also mean something is not worth the time.", avoid: "Don't use it without context to give precise instructions or a formal opinion: it can be taken the other way." },
      { register: "Insult · aimed at a person", context: "Calls someone a “donkey”: an attack on their intelligence, as in Spanish. “Ya” is a way of addressing someone, borrowed from Arabic. A joke between friends is still an insult if the other person doesn't accept it.", avoid: "Don't say it to strangers, colleagues or anyone in an argument; it can humiliate and start a fight." },
      { register: "Strong insult · direct rejection", context: "Like “go to hell!”: it shows anger and sends the other person away. “Azazel” is a biblical reference; here it is a rejection, not a goodbye. This form is said to a man.", avoid: "Don't use it to say goodbye, to joke with someone you don't know well or to settle a conflict: it is hostile." },
      { register: "Vulgar · shit", context: "It can mean excrement, vent frustration or call something “crap”. As in Spanish, saying it about a situation is not the same as saying it about a person.", avoid: "Don't use it with customers, in class or in a formal meeting; aimed at someone it is offensive." },
      { register: "Very vulgar · sexual insult", context: "Used as an angry exclamation, but this Arabic-origin insult refers to the genitals of the other person's mother. The equivalent “fuck!” shows how it is used, not how offensive it really is.", avoid: "Don't aim it at anyone or use it with strangers, at work or in an argument: it can be far more aggressive than the Spanish “¡joder!”." },
    ],
  },
};

/** Word-root notes and related words, by their Spanish text. */
const ROOTS_EN: Record<string, string> = {
  "La raíz de «estar completo, en paz». Saludar es desear que el otro esté entero.": "The root of “being whole, at peace”. To greet someone is to wish them wholeness.",
  "Literalmente «¿cuál es tu paz?»: la misma raíz de shalom.": "Literally “what is your peace?”: the same root as shalom.",
  "La raíz de «ser bueno». Aparece en todos los saludos del día.": "The root of “being good”. It appears in every greeting of the day.",
  "La raíz de «agradecer, reconocer». La י se esconde, pero ד y ה siguen ahí.": "The root of “to thank, to acknowledge”. The י hides, but ד and ה are still there.",
  "La raíz de «pedir, buscar»: «por favor» es literalmente «en petición».": "The root of “to ask, to seek”: “please” is literally “in request”.",
  "La raíz de «ver»: es exactamente «¡nos vemos!».": "The root of “to see”: it is exactly “see you!”.",
  "La raíz del tres: de ella salen treinta, tercero y triángulo.": "The root of three: thirty, third and triangle all come from it.",
  "La raíz del cinco, como «quinto» y «cincuenta» en español.": "The root of five, as in “fifth” and “fifty”.",
  "La raíz del siete: una semana son «siete» días.": "The root of seven: a week is “seven” days.",
  "La raíz del diez.": "The root of ten.",
  "La raíz del pan. La conoces de un nombre de ciudad: Belén es «casa del pan».": "The root of bread. You know it from a city name: Bethlehem is “house of bread”.",
  "La raíz de la leche, igual que «lácteo» sale de «leche».": "The root of milk; “dairy” is built on it.",
  "La raíz de «comer».": "The root of “to eat”.",
  "La raíz de «beber».": "The root of “to drink”.",
  "La raíz de «andar, ir».": "The root of “to walk, to go”.",
  "La raíz de «querer».": "The root of “to want”.",
  "La raíz de «amar».": "The root of “to love”.",
  "La raíz de «hablar»: una «cosa» es algo de lo que se habla.": "The root of “to speak”: a “thing” is something you speak about.",
  "La raíz de «saber».": "The root of “to know”.",
  "La raíz de «servir»: igual que en español decimos «los servicios».": "The root of “to serve”: Spanish also calls the toilets “los servicios”.",
  "La raíz de «subir»: el precio «sube a» tanto.": "The root of “to go up”: the price “comes up to” so much.",
  "La raíz de «entender, distinguir».": "The root of “to understand, to tell apart”.",
  "La raíz de «perdonar».": "The root of “to forgive”.",
  "La raíz de «oír»: literalmente «¿qué se oye?».": "The root of “to hear”: literally “what is heard?”.",
  "La raíz de «hablar».": "The root of “to speak”.",
  "La raíz de «aprender»: el alumno es «el que aprende».": "The root of “to learn”: a student is “one who learns”.",
  "La raíz de «enfriar».": "The root of “to cool”.",
  "La raíz de «andar, ir», aquí en plural.": "The root of “to walk, to go”, here in the plural.",
  "La raíz de «comer», aquí en femenino.": "The root of “to eat”, here in the feminine.",
  "completo, entero": "complete, whole",
  "paz / hola": "peace / hello",
  "buena / un favor": "good (feminine) / a favor",
  agradezco: "I thank",
  pido: "I ask",
  veo: "I see",
  treinta: "thirty",
  "quinto / jueves": "fifth / Thursday",
  semana: "week",
  veinte: "twenty",
  "Belén": "Bethlehem",
  "lácteo": "dairy",
  comida: "food",
  banquete: "feast",
  caminata: "a walk",
  "voluntad, deseo": "will, wish",
  amor: "love",
  "cosa / palabra": "thing / word",
  conocimiento: "knowledge",
  servicio: "service",
  "subida / emigrar a Israel": "going up / moving to Israel",
  entendimiento: "understanding",
  perdono: "I forgive",
  oigo: "I hear",
  alumno: "student",
  "frío": "cold",
};

/** Instructions, questions and feedback shown in lessons, quizzes, flashcards and the session. */
const UI_EN: Record<string, string> = {
  "¡Correcto!": "Correct!",
  "Respuesta correcta:": "Correct answer:",
  Continuar: "Continue",
  "Ver vocales": "Show vowels",
  "Raíz": "Root",
  "De la misma raíz:": "From the same root:",
  "Puente · registro y cultura": "Bridge · register and culture",
  "Cuándo NO usarlo:": "When NOT to use it:",
  "Nuevo · letra": "New · letter",
  "Nuevo · palabra": "New · word",
  "Nuevo · frase": "New · phrase",
  "Nuevo · oración": "New · sentence",
  "Ocultar vocales": "Hide vowels",
  "Mostrar vocales": "Show vowels",
  "Así se escribe de verdad: en la calle, en el móvil y en los periódicos no hay vocales.": "This is how it is really written: on the street, on phones and in newspapers there are no vowels.",
  "Escuchar lento": "Listen slowly",
  Entendido: "Got it",
  "Puente · del español al hebreo": "Bridge · from Spanish to Hebrew",
  Seguir: "Next",
  "Lectura real": "Real-life reading",
  "Ahora, sin vocales": "Now, without vowels",
  "En Israel, los letreros, los mensajes y los periódicos se escriben solo con consonantes: los puntitos son para los niños y para quien empieza. Es como leer «q tl?» en un mensaje: tu cabeza pone las vocales. En los próximos ejercicios algunas palabras vendrán así. Si te atascas, toca «Ver vocales».":
    "In Israel, signs, messages and newspapers are written with consonants only: the dots are for children and beginners. It is like reading “hw r u?” in a text: your head fills in the vowels. Some words in the next exercises will look like this. If you get stuck, tap “Ver vocales”.",
  Vamos: "Let's go",
  "Lee sin vocales, como en la vida real. ¿Qué significa?": "Read it without vowels, as in real life. What does it mean?",
  "¿Qué letra es?": "Which letter is it?",
  "¿Cuál es esta letra?": "Which one is this letter?",
  "¿Qué significa?": "What does it mean?",
  "¿Cómo se dice en hebreo?": "How do you say it in Hebrew?",
  "Traduce al español (escribe con tildes)": "Translate into Spanish (type the accent marks)",
  Comprobar: "Check",
  "Construye la frase en hebreo (de derecha a izquierda). Toca una palabra para oírla.": "Build the phrase in Hebrew (right to left). Tap a word to hear it.",
  "¡Perfecto!": "Perfect!",
  "Se te entiende a la primera.": "You are understood first time.",
  "¡Casi!": "Almost!",
  "Vas muy bien. Escucha el modelo una vez más y repite despacio.": "You are doing well. Listen to the model once more and repeat slowly.",
  "Todavía no, pero estás hablando": "Not yet, but you are speaking",
  "Escucha el modelo y prueba otra vez, sin prisa.": "Listen to the model and try again, no rush.",
  "Dilo tú": "Your turn to say it",
  "Escucha y repite en voz alta, como un eco.": "Listen and repeat aloud, like an echo.",
  "Te escucho…": "I'm listening…",
  "Grabando… toca para parar": "Recording… tap to stop",
  "Toca el micrófono y di la frase": "Tap the microphone and say the phrase",
  "Toca para grabarte y oírte junto al modelo": "Tap to record yourself and hear it next to the model",
  "Este dispositivo no permite usar el micrófono aquí. Repite la frase en voz alta dos o tres veces.": "This device won't allow the microphone here. Say the phrase aloud two or three times.",
  "Sin micrófono no pasa nada: repite la frase en voz alta y sigue adelante.": "No microphone, no problem: say the phrase aloud and carry on.",
  "No te oí bien. Acércate al micrófono y prueba otra vez.": "I didn't hear you well. Move closer to the microphone and try again.",
  "Aquí no funciona el reconocimiento de voz. Graba tu voz y compárala con el modelo.": "Speech recognition doesn't work here. Record your voice and compare it with the model.",
  "Esto oí:": "This is what I heard:",
  "nada claro": "nothing clear",
  "Tu voz": "Your voice",
  "El modelo. Escúchalos uno tras otro.": "The model. Listen to them one after the other.",
  "¡Me salió!": "I got it!",
  "Saltar por ahora": "Skip for now",
  "¡Empezar!": "Start!",
  "Preparando la lección…": "Getting the lesson ready…",
  "Esta lección está detrás del interruptor 🌶️ Palabrotas. Actívalo y se abre al momento.": "This lesson sits behind the 🌶️ Palabrotas switch. Turn it on and it opens right away.",
  "Activar 🌶️ Palabrotas y abrir la lección": "Turn on 🌶️ Palabrotas and open the lesson",
  "Volver al camino": "Back to the path",
  "¡Lección completada!": "Lesson complete!",
  "Las tarjetas volverán a aparecer en tu repaso a intervalos crecientes.": "The cards will come back in your review at growing intervals.",
  "Repetir lección": "Repeat the lesson",
  Repaso: "Review",
  "Aún no tienes tarjetas. Completa tu primera lección.": "You have no cards yet. Complete your first lesson.",
  "¡Estás al día! Puedes practicar tarjetas al azar sin afectar mucho tu calendario.": "You are up to date! You can practice random cards without changing your schedule much.",
  "🃏 Tarjetas": "Flashcards",
  "Gira la tarjeta y evalúa tu memoria tú mismo.": "Flip the card and rate your own memory.",
  "🎯 Quiz": "Quiz",
  "Opción múltiple y traducción escrita al español.": "Multiple choice and typed translation into Spanish.",
  "¡Repaso terminado!": "Review finished!",
  "Hebreo → Español": "Hebrew → Spanish",
  "Español → Hebreo": "Spanish → Hebrew",
  "Toca para ver la respuesta": "Tap to see the answer",
  "Otra vez": "Again",
  "Difícil": "Hard",
  Bien: "Good",
  "Fácil": "Easy",
  "Preparando tu sesión…": "Getting your session ready…",
  "Sesión de 2 minutos": "Two-minute session",
  "Todavía no tienes tarjetas que repasar. Completa tu primera lección y vuelve: aquí te esperarán un repaso rápido, una frase para decir en voz alta y una lectura.": "You have no cards to review yet. Complete your first lesson and come back: a quick review, a phrase to say aloud and a reading will be waiting here.",
  "Empieza la lección 1": "Start lesson 1",
  "¡Hecho! Racha protegida": "Done! Streak protected",
  "Dos minutos hoy valen más que una hora el domingo.": "Two minutes today are worth more than an hour on Sunday.",
};

const DICT = new Map<string, string>([...Object.entries(ROOTS_EN), ...Object.entries(UI_EN)]);
for (const lesson of LESSONS) {
  const t = LESSON_EN[lesson.id];
  if (!t) continue;
  const add = (es: string | undefined, en: string | undefined) => { if (es && en) DICT.set(es, en); };
  add(lesson.title, t.title);
  add(lesson.intro, t.intro);
  add(lesson.puente.title, t.puente.title);
  add(lesson.puente.body, t.puente.body);
  lesson.puente.ex?.forEach((e, i) => add(e.es, t.puente.ex?.[i]));
  lesson.items.forEach((item, i) => {
    add(item.es, t.items[i]);
    add(item.note, t.notes?.[i]);
    add(item.usage?.register, t.usage?.[i]?.register);
    add(item.usage?.context, t.usage?.[i]?.context);
    add(item.usage?.avoid, t.usage?.[i]?.avoid);
  });
}

/** The English help line for a piece of Spanish, or undefined when there is none. */
export const en = (es: string): string | undefined => DICT.get(es.trim());

/** English for the spelling tips that come with a typed answer. */
export const enTip = (tip: string) =>
  tip.replace(/^Ojo con la ortografía: /, "Watch the Spanish spelling: ").replace(/^Casi perfecto\. Se escribe /, "Almost perfect. It is spelled ");
