'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Locale, Tri } from './types'

export type { Locale, Tri }
export { fmt } from './types'

export const LOCALES: { code: Locale; short: string; native: string; latin: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'fr', short: 'FR', native: 'Français', latin: 'French', dir: 'ltr' },
  { code: 'en', short: 'EN', native: 'English', latin: 'English', dir: 'ltr' },
  { code: 'ar', short: 'AR', native: 'العربية', latin: 'Arabic', dir: 'rtl' },
]

const fr = {
  brand: 'Mémoire 2046',
  nav: { explore: 'Explorer', tour3d: 'Visite 3D', timeline: 'Chronologie', tours: 'Parcours', menu: 'Menu', close: 'Fermer' },
  search: {
    label: 'Rechercher',
    placeholder: 'Une découverte, une année, une salle…',
    empty: 'Aucun résultat pour « {q} ».',
    hint: '↑ ↓ pour naviguer · Entrée pour ouvrir',
    suggestions: 'Suggestions',
    results: '{n} résultats',
    result1: '1 résultat',
    rooms: 'Salles',
    tryLabel: 'Essayez',
    tries: ['2030', 'océan', 'Mars', 'vaccin'],
    clear: 'Effacer',
    navigate: 'naviguer',
    open: 'ouvrir',
    close: 'fermer',
  },
  lang: 'Langue',
  langTitle: 'Langue du musée',
  theme: { toLight: 'Passer en mode clair', toDark: 'Passer en mode sombre', label: 'Apparence', light: 'Clair', dark: 'Sombre' },
  sound: { on: 'Couper la musique d’ambiance', off: 'Écouter la musique d’ambiance', label: 'Musique' },
  hero: {
    quote: ['Nous devons savoir.', 'Nous saurons.'],
    original: 'Wir müssen wissen. Wir werden wissen.',
    author: 'David Hilbert',
    role: 'Mathématicien allemand',
    year: '1930',
    note: 'Sa réponse à ceux qui pensaient que certaines vérités resteraient à jamais inconnaissables. Gravée sur sa tombe, elle est l’esprit de ce musée.',
    portrait: 'Portrait de David Hilbert, 1912',
    portraitCap: '1912 · Domaine public',
    lead: 'Le musée des réussites de l’humanité, de 2006 à 2046. {n} souvenirs rapportés du futur, à parcourir en trois dimensions ou en galerie.',
    cta3d: 'Entrer dans la visite 3D',
    ctaExplore: 'Explorer la galerie',
    stats: { works: 'œuvres', halls: 'salles', years: 'ans d’histoire' },
  },
  ways: {
    title: 'Deux façons de visiter',
    sub: 'Marchez dans les salles ou parcourez les dossiers : le contenu est le même.',
    tour3d: {
      title: 'Visite en 3D',
      text: 'Huit salles à parcourir au clavier, à la souris ou au doigt, de la première œuvre à la dernière.',
      cta: 'Lancer la visite',
    },
    gallery: {
      title: 'Galerie',
      text: 'Filtrez par salle ou par époque, puis ouvrez chaque dossier à votre rythme.',
      cta: 'Ouvrir la galerie',
    },
  },
  halls: {
    title: 'Huit salles',
    sub: 'Chaque salle réunit six œuvres : des faits d’hier et des souvenirs de demain.',
    count: '{n} œuvres',
  },
  timelineHome: {
    title: '2006 → 2046',
    sub: 'Quarante ans sur une seule ligne : ce qui s’est produit, puis ce que nous avons vu.',
    cta: 'Voir la chronologie',
    here: 'Vous êtes ici · 2026',
  },
  era: { past: 'Archive', future: 'Rapporté de 2046' },
  explore: {
    title: 'Galerie',
    sub: '{n} œuvres réparties en huit salles, de 2006 à 2046.',
    allHalls: 'Toutes les salles',
    searchPh: 'Filtrer par mot-clé…',
    count: '{n} résultats',
    empty: 'Aucune œuvre ne correspond.',
    reset: 'Réinitialiser',
    eraAll: 'Toutes les époques',
    eraPast: '2006 – 2026',
    eraFuture: '2027 – 2046',
  },
  exhibit: {
    room: 'Salle',
    year: 'Année',
    credit: 'Source et licence de l’image : {c} — {l}',
    illus: 'Illustration générative · Mémoire 2046',
    view3d: 'Voir dans la visite 3D',
    prev: 'Précédent',
    next: 'Suivant',
    same: 'Dans la même salle',
  },
  timeline: {
    title: 'Chronologie',
    sub: 'De 2006 à 2046, dans l’ordre où les choses sont arrivées.',
    today: 'Aujourd’hui · 2026',
  },
  tm: {
    title: 'Machine à remonter le temps',
    sub: 'Choisissez une année entre 2006 et 2046. Au-delà de 2026, les souvenirs s’effacent : stabilisez-les avant qu’il ne soit trop tard.',
    year: 'Année',
    past: 'Archive vérifiable',
    future: 'Souvenir du futur',
    fading: 'Souvenir instable…',
    stabilize: 'Stabiliser le souvenir',
    nearest: 'Les œuvres les plus proches de cette année',
  },
  guide: {
    open: 'Guide',
    title: 'Guide hors ligne',
    ask: 'Demander au guide',
    close: 'Fermer le guide',
    loading: 'Chargement du guide…',
    error: 'Le guide n’a pas pu se charger. Vérifiez la connexion pour la première visite.',
    retry: 'Réessayer',
  },
  a11y: { label: 'Accessibilité', contrast: 'Contraste élevé', large: 'Texte agrandi', calm: 'Réduire les animations' },
  tours: {
    title: 'Parcours',
    sub: 'Six fils conducteurs pour traverser le musée par thème.',
    steps: '{n} étapes',
    start: 'Commencer',
  },
  tour3d: {
    exit: 'Quitter',
    room: 'Salle',
    help: 'Aide',
    fullscreen: 'Plein écran',
    rooms: 'Salles et œuvres',
    open: 'Ouvrir la fiche',
    auto: 'Visite automatique',
    autoStop: 'Arrêter',
    controls: 'Se déplacer',
    c1: 'Z Q S D ou flèches — marcher',
    c2: 'Glisser — regarder autour',
    c3: 'Molette — avancer ou reculer',
    c4: 'Clic sur une œuvre — s’en approcher',
    c5: 'Liste — aller directement à une œuvre',
    c6: 'Double-clic au sol — y marcher',
    c7: 'M — plan · 1 à 8 — changer de salle',
    loading: 'Construction du musée…',
    end: 'Fin de la visite',
    forward: 'Avancer',
    back: 'Reculer',
    map: 'Plan du musée',
    prev: 'Œuvre précédente',
    next: 'Œuvre suivante',
    joystick: 'Se déplacer',
    error: 'La visite 3D nécessite WebGL, qui n’est pas disponible sur cet appareil.',
    gallery: 'Ouvrir la galerie',
  },
  footer: {
    tagline: 'Le musée des réussites de l’humanité, 2006 – 2046.',
    discover: 'Découvrir',
    edition: 'Nuit de l’Info 2026 · 20ᵉ édition',
    made: 'Projet réalisé pendant la Nuit de l’Info.',
  },
  notFound: { title: 'Page introuvable', text: 'Ce souvenir n’existe pas ou s’est effacé.', cta: 'Retour à l’accueil' },
  skip: 'Aller au contenu',
}

type Messages = typeof fr

const en: Messages = {
  brand: 'Mémoire 2046',
  nav: { explore: 'Explore', tour3d: '3D Tour', timeline: 'Timeline', tours: 'Routes', menu: 'Menu', close: 'Close' },
  search: {
    label: 'Search',
    placeholder: 'A discovery, a year, a room…',
    empty: 'No results for “{q}”.',
    hint: '↑ ↓ to navigate · Enter to open',
    suggestions: 'Suggestions',
    results: '{n} results',
    result1: '1 result',
    rooms: 'Rooms',
    tryLabel: 'Try',
    tries: ['2030', 'ocean', 'Mars', 'vaccine'],
    clear: 'Clear',
    navigate: 'navigate',
    open: 'open',
    close: 'close',
  },
  lang: 'Language',
  langTitle: 'Museum language',
  theme: { toLight: 'Switch to light mode', toDark: 'Switch to dark mode', label: 'Appearance', light: 'Light', dark: 'Dark' },
  sound: { on: 'Mute the ambient music', off: 'Play the ambient music', label: 'Music' },
  hero: {
    quote: ['We must know.', 'We will know.'],
    original: 'Wir müssen wissen. Wir werden wissen.',
    author: 'David Hilbert',
    role: 'German mathematician',
    year: '1930',
    note: 'His answer to those who believed some truths would stay unknowable forever. Engraved on his grave, it is the spirit of this museum.',
    portrait: 'Portrait of David Hilbert, 1912',
    portraitCap: '1912 · Public domain',
    lead: 'The museum of humanity’s achievements, from 2006 to 2046. {n} memories brought back from the future — walk through them in 3D or browse the gallery.',
    cta3d: 'Enter the 3D tour',
    ctaExplore: 'Explore the gallery',
    stats: { works: 'works', halls: 'rooms', years: 'years of history' },
  },
  ways: {
    title: 'Two ways to visit',
    sub: 'Walk through the rooms or browse the files: the content is the same.',
    tour3d: {
      title: '3D tour',
      text: 'Eight rooms to explore by keyboard, mouse or touch, from the first work to the last.',
      cta: 'Start the tour',
    },
    gallery: {
      title: 'Gallery',
      text: 'Filter by room or era, then open each file at your own pace.',
      cta: 'Open the gallery',
    },
  },
  halls: {
    title: 'Eight rooms',
    sub: 'Each room holds six works: facts from yesterday and memories of tomorrow.',
    count: '{n} works',
  },
  timelineHome: {
    title: '2006 → 2046',
    sub: 'Forty years on a single line: what happened, then what we saw.',
    cta: 'View the timeline',
    here: 'You are here · 2026',
  },
  era: { past: 'Archive', future: 'Brought back from 2046' },
  explore: {
    title: 'Gallery',
    sub: '{n} works across eight rooms, from 2006 to 2046.',
    allHalls: 'All rooms',
    searchPh: 'Filter by keyword…',
    count: '{n} results',
    empty: 'No work matches.',
    reset: 'Reset',
    eraAll: 'All eras',
    eraPast: '2006 – 2026',
    eraFuture: '2027 – 2046',
  },
  exhibit: {
    room: 'Room',
    year: 'Year',
    credit: 'Image source and licence: {c} — {l}',
    illus: 'Generative illustration · Mémoire 2046',
    view3d: 'See it in the 3D tour',
    prev: 'Previous',
    next: 'Next',
    same: 'In the same room',
  },
  timeline: {
    title: 'Timeline',
    sub: 'From 2006 to 2046, in the order things happened.',
    today: 'Today · 2026',
  },
  tm: {
    title: 'Time machine',
    sub: 'Pick a year between 2006 and 2046. Beyond 2026 the memories fade: stabilise them before it is too late.',
    year: 'Year',
    past: 'Verifiable archive',
    future: 'Memory of the future',
    fading: 'Unstable memory…',
    stabilize: 'Stabilise the memory',
    nearest: 'Works closest to this year',
  },
  guide: {
    open: 'Guide',
    title: 'Offline guide',
    ask: 'Ask the guide',
    close: 'Close the guide',
    loading: 'Loading the guide…',
    error: 'The guide could not load. The first visit needs a connection.',
    retry: 'Try again',
  },
  a11y: { label: 'Accessibility', contrast: 'High contrast', large: 'Larger text', calm: 'Reduce motion' },
  tours: {
    title: 'Routes',
    sub: 'Six threads to cross the museum by theme.',
    steps: '{n} stops',
    start: 'Start',
  },
  tour3d: {
    exit: 'Exit',
    room: 'Room',
    help: 'Help',
    fullscreen: 'Fullscreen',
    rooms: 'Rooms and works',
    open: 'Open the page',
    auto: 'Automatic tour',
    autoStop: 'Stop',
    controls: 'Controls',
    c1: 'W A S D or arrows — walk',
    c2: 'Drag — look around',
    c3: 'Scroll — move forward or back',
    c4: 'Click a work — walk up to it',
    c5: 'List — jump straight to any work',
    c6: 'Double-click the floor — walk there',
    c7: 'M — map · 1 to 8 — change room',
    loading: 'Building the museum…',
    end: 'End of the tour',
    forward: 'Forward',
    back: 'Back',
    map: 'Museum map',
    prev: 'Previous work',
    next: 'Next work',
    joystick: 'Move',
    error: 'The 3D tour needs WebGL, which is not available on this device.',
    gallery: 'Open the gallery',
  },
  footer: {
    tagline: 'The museum of humanity’s achievements, 2006 – 2046.',
    discover: 'Discover',
    edition: 'Nuit de l’Info 2026 · 20th edition',
    made: 'Built during the Nuit de l’Info.',
  },
  notFound: { title: 'Page not found', text: 'This memory does not exist or has faded away.', cta: 'Back to home' },
  skip: 'Skip to content',
}

const ar: Messages = {
  brand: 'ذاكرة 2046',
  nav: { explore: 'استكشاف', tour3d: 'جولة ثلاثية الأبعاد', timeline: 'الخط الزمني', tours: 'مسارات', menu: 'القائمة', close: 'إغلاق' },
  search: {
    label: 'بحث',
    placeholder: 'اكتشاف، سنة، قاعة…',
    empty: 'لا توجد نتائج لـ «{q}».',
    hint: '↑ ↓ للتنقل · Enter للفتح',
    suggestions: 'اقتراحات',
    results: '{n} نتيجة',
    result1: 'نتيجة واحدة',
    rooms: 'القاعات',
    tryLabel: 'جرّب',
    tries: ['2030', 'محيط', 'المريخ', 'لقاح'],
    clear: 'مسح',
    navigate: 'للتنقل',
    open: 'للفتح',
    close: 'للإغلاق',
  },
  lang: 'اللغة',
  langTitle: 'لغة المتحف',
  theme: { toLight: 'التبديل إلى الوضع الفاتح', toDark: 'التبديل إلى الوضع الداكن', label: 'المظهر', light: 'فاتح', dark: 'داكن' },
  sound: { on: 'إيقاف الموسيقى', off: 'تشغيل الموسيقى', label: 'الموسيقى' },
  hero: {
    quote: ['علينا أن نعرف.', 'وسوف نعرف.'],
    original: 'Wir müssen wissen. Wir werden wissen.',
    author: 'ديفيد هيلبرت',
    role: 'عالم رياضيات ألماني',
    year: '1930',
    note: 'كان هذا ردّه على من ظنّوا أن بعض الحقائق ستبقى مجهولة إلى الأبد. نُقشت العبارة على قبره، وهي روح هذا المتحف.',
    portrait: 'صورة ديفيد هيلبرت، 1912',
    portraitCap: '1912 · ملك عام',
    lead: 'متحف إنجازات البشرية من 2006 إلى 2046. {n} ذكرى عائدة من المستقبل، تتجوّل بينها في ثلاثة أبعاد أو تتصفحها في المعرض.',
    cta3d: 'ادخل الجولة ثلاثية الأبعاد',
    ctaExplore: 'استكشف المعرض',
    stats: { works: 'عملاً', halls: 'قاعات', years: 'عاماً من التاريخ' },
  },
  ways: {
    title: 'طريقتان للزيارة',
    sub: 'تجوّل بين القاعات أو تصفّح الملفات: المحتوى واحد.',
    tour3d: {
      title: 'جولة ثلاثية الأبعاد',
      text: 'ثماني قاعات تستكشفها بلوحة المفاتيح أو الفأرة أو اللمس، من أول عمل إلى آخره.',
      cta: 'ابدأ الجولة',
    },
    gallery: {
      title: 'المعرض',
      text: 'صفِّ الأعمال بحسب القاعة أو الحقبة، ثم افتح كل ملف على مهلك.',
      cta: 'افتح المعرض',
    },
  },
  halls: {
    title: 'ثماني قاعات',
    sub: 'تضمّ كل قاعة ستة أعمال: وقائع الأمس وذكريات الغد.',
    count: '{n} أعمال',
  },
  timelineHome: {
    title: '2006 ← 2046',
    sub: 'أربعون عاماً على خط واحد: ما حدث فعلاً، ثم ما رأيناه.',
    cta: 'اعرض الخط الزمني',
    here: 'أنت هنا · 2026',
  },
  era: { past: 'أرشيف', future: 'من عام 2046' },
  explore: {
    title: 'المعرض',
    sub: '{n} عملاً موزعة على ثماني قاعات، من 2006 إلى 2046.',
    allHalls: 'كل القاعات',
    searchPh: 'صفِّ بكلمة مفتاحية…',
    count: '{n} نتيجة',
    empty: 'لا يوجد عمل مطابق.',
    reset: 'إعادة الضبط',
    eraAll: 'كل الحقب',
    eraPast: '2006 – 2026',
    eraFuture: '2027 – 2046',
  },
  exhibit: {
    room: 'القاعة',
    year: 'السنة',
    credit: 'مصدر الصورة والترخيص: {c} — {l}',
    illus: 'رسم توليدي · ذاكرة 2046',
    view3d: 'شاهده في الجولة ثلاثية الأبعاد',
    prev: 'السابق',
    next: 'التالي',
    same: 'في القاعة نفسها',
  },
  timeline: {
    title: 'الخط الزمني',
    sub: 'من 2006 إلى 2046، بحسب تسلسل الأحداث.',
    today: 'اليوم · 2026',
  },
  tm: {
    title: 'آلة الزمن',
    sub: 'اختر سنة بين 2006 و2046. بعد 2026 تتلاشى الذكريات: ثبّتها قبل فوات الأوان.',
    year: 'السنة',
    past: 'أرشيف موثّق',
    future: 'ذكرى من المستقبل',
    fading: 'ذكرى غير مستقرة…',
    stabilize: 'ثبّت الذكرى',
    nearest: 'أقرب الأعمال إلى هذه السنة',
  },
  guide: {
    open: 'المرشد',
    title: 'المرشد دون اتصال',
    ask: 'اسأل المرشد',
    close: 'إغلاق المرشد',
    loading: 'جارٍ تحميل المرشد…',
    error: 'تعذّر تحميل المرشد. تحتاج الزيارة الأولى إلى اتصال.',
    retry: 'إعادة المحاولة',
  },
  a11y: { label: 'إمكانية الوصول', contrast: 'تباين عالٍ', large: 'نص أكبر', calm: 'تقليل الحركة' },
  tours: {
    title: 'مسارات',
    sub: 'ستة خيوط ناظمة لعبور المتحف بحسب الموضوع.',
    steps: '{n} محطات',
    start: 'ابدأ',
  },
  tour3d: {
    exit: 'خروج',
    room: 'قاعة',
    help: 'مساعدة',
    fullscreen: 'ملء الشاشة',
    rooms: 'القاعات والأعمال',
    open: 'افتح الصفحة',
    auto: 'جولة تلقائية',
    autoStop: 'إيقاف',
    controls: 'التحكّم',
    c1: 'الأسهم أو W A S D — للمشي',
    c2: 'اسحب — للنظر حولك',
    c3: 'عجلة الفأرة — للتقدّم والتراجع',
    c4: 'انقر على عمل — لتقترب منه',
    c5: 'القائمة — للانتقال مباشرة إلى أي عمل',
    c6: 'نقر مزدوج على الأرض — للمشي إليها',
    c7: 'M — المخطط · من 1 إلى 8 — تغيير القاعة',
    loading: 'جارٍ بناء المتحف…',
    end: 'نهاية الجولة',
    forward: 'تقدّم',
    back: 'تراجع',
    map: 'مخطط المتحف',
    prev: 'العمل السابق',
    next: 'العمل التالي',
    joystick: 'التحرّك',
    error: 'تتطلّب الجولة ثلاثية الأبعاد تقنية WebGL، وهي غير متاحة على هذا الجهاز.',
    gallery: 'افتح المعرض',
  },
  footer: {
    tagline: 'متحف إنجازات البشرية، 2006 – 2046.',
    discover: 'اكتشف',
    edition: 'ليلة المعلوماتية 2026 · الدورة العشرون',
    made: 'أُنجز خلال ليلة المعلوماتية.',
  },
  notFound: { title: 'الصفحة غير موجودة', text: 'هذه الذكرى غير موجودة أو انطفأت.', cta: 'العودة إلى الرئيسية' },
  skip: 'انتقل إلى المحتوى',
}

const messages: Record<Locale, Messages> = { fr, en, ar }

interface Value {
  locale: Locale
  setLocale: (l: Locale) => void
  t: Messages
  tr: (x: Tri) => string
  dir: 'ltr' | 'rtl'
}

const Ctx = createContext<Value | null>(null)

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('fr')

  useEffect(() => {
    try {
      const s = localStorage.getItem('m46-lang') as Locale | null
      if (s && messages[s]) setLocaleState(s)
    } catch {}
  }, [])

  useEffect(() => {
    const m = LOCALES.find((l) => l.code === locale)!
    document.documentElement.lang = locale
    document.documentElement.dir = m.dir
  }, [locale])

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    try {
      localStorage.setItem('m46-lang', l)
    } catch {}
  }, [])

  const value = useMemo<Value>(
    () => ({
      locale,
      setLocale,
      t: messages[locale],
      tr: (x: Tri) => x[locale],
      dir: locale === 'ar' ? 'rtl' : 'ltr',
    }),
    [locale, setLocale],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLocale() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLocale must be used inside LocaleProvider')
  return v
}