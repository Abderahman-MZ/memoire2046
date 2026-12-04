import { L, type Tri } from '@/lib/types'
import { extraExhibits } from './extra'
import { CREDITS } from './images'

export const NOW = 2026

export interface Hall {
  slug: string
  num: string
  accent: string
  image: string
  name: Tri
  tagline: Tri
}

export interface Exhibit {
  slug: string
  year: number
  hall: string
  title: Tri
  summary: Tri
  text: Tri
  image?: string
  credit?: string
  license?: string
}

export const halls: Hall[] = [
  {
    slug: 'living-planet',
    num: '01',
    accent: '#57ba95',
    image: '/images/halls/01-living-planet.webp',
    name: L('Planète vivante', 'Living Planet', 'الكوكب الحي'),
    tagline: L(
      'Climat, océans, villes : ce que nous avons décidé de protéger.',
      'Climate, oceans, cities: what we chose to protect.',
      'المناخ والمحيطات والمدن: ما قررنا أن نحميه.',
    ),
  },
  {
    slug: 'human-frontier',
    num: '02',
    accent: '#e3816f',
    image: '/images/halls/02-human-frontier.webp',
    name: L('Santé & vivant', 'Health & Life', 'الصحة والحياة'),
    tagline: L(
      'Soigner autrement : les outils qui ont changé la médecine.',
      'Care, reinvented: the tools that changed medicine.',
      'العناية بالإنسان من جديد: أدوات غيّرت وجه الطب.',
    ),
  },
  {
    slug: 'intelligence',
    num: '03',
    accent: '#7097e9',
    image: '/images/halls/03-intelligence.webp',
    name: L('Savoir & calcul', 'Knowledge & Computation', 'المعرفة والحوسبة'),
    tagline: L(
      'Quand la physique et le calcul percent les secrets de la matière.',
      'Where physics and computation unlock matter and life.',
      'حين تكشف الفيزياء والحوسبة أسرار المادة والحياة.',
    ),
  },
  {
    slug: 'cosmos',
    num: '04',
    accent: '#b592e9',
    image: '/images/halls/04-cosmos.webp',
    name: L('Cosmos', 'Cosmos', 'الكون'),
    tagline: L(
      'Écouter, photographier, sonder l’Univers.',
      'Listening to, photographing and probing the Universe.',
      'الإصغاء إلى الكون وتصويره واستكشافه.',
    ),
  },
  {
    slug: 'civilization',
    num: '05',
    accent: '#dbae60',
    image: '/images/halls/05-civilization.webp',
    name: L('Villes & communs', 'Cities & Commons', 'المدن والمشتركات'),
    tagline: L(
      'Habiter ensemble : eau, ombre et proximité.',
      'Living together: water, shade and proximity.',
      'العيش المشترك: الماء والظل والقرب.',
    ),
  },
  {
    slug: 'humanity',
    num: '06',
    accent: '#64c6cb',
    image: '/images/halls/06-humanity.webp',
    name: L('Humanité', 'Humanity', 'الإنسانية'),
    tagline: L(
      'Éducation, solidarité, science citoyenne.',
      'Education, solidarity, citizen science.',
      'التعليم والتضامن والعلم المواطِن.',
    ),
  },
  {
    slug: 'matter-energy',
    num: '07',
    accent: '#e49d53',
    image: '/images/halls/07-matter-energy.webp',
    name: L('Matière & énergie', 'Matter & Energy', 'المادة والطاقة'),
    tagline: L(
      'Fusion, soleil, matériaux vivants.',
      'Fusion, sunlight, living materials.',
      'الاندماج والشمس والمواد الحية.',
    ),
  },
  {
    slug: 'curiosities',
    num: '08',
    accent: '#dd77b1',
    image: '/images/halls/08-curiosities.webp',
    name: L('Cabinet de curiosités', 'Cabinet of Curiosities', 'خزانة الطرائف'),
    tagline: L(
      'Hasards heureux et inventions de concours Lépine.',
      'Happy accidents and Lépine-style inventions.',
      'مصادفات سعيدة واختراعات على طريقة مسابقة لوبين.',
    ),
  },
]

const baseExhibits: Exhibit[] = [
  // ───────── 01 · Planète vivante
  {
    slug: 'paris-agreement',
    year: 2015,
    hall: 'living-planet',
    title: L('L’Accord de Paris', 'The Paris Agreement', 'اتفاق باريس'),
    summary: L(
      'Près de 200 États s’engagent ensemble à contenir le réchauffement.',
      'Nearly 200 nations commit together to limiting warming.',
      'قرابة مئتي دولة تتعهّد معاً بكبح الاحترار العالمي.',
    ),
    text: L(
      'Le 12 décembre 2015, la COP21 adopte le premier accord climatique universel. Il ne règle rien d’un trait de plume, mais fixe un cap commun, des engagements nationaux révisables tous les cinq ans et une exigence de transparence que nul ne peut plus ignorer.',
      'On 12 December 2015, COP21 adopted the first universal climate agreement. It settles nothing overnight, but sets a shared course, national pledges reviewed every five years, and a transparency standard no government can now ignore.',
      'في 12 ديسمبر 2015 اعتمد مؤتمر باريس أول اتفاق مناخي شامل. لم يحلّ الأزمة بضربة واحدة، لكنه رسم وجهة مشتركة، وألزم الدول بمراجعة تعهداتها كل خمس سنوات، وأرسى معياراً للشفافية لم يعد بوسع أحد تجاهله.',
    ),
    image: '/images/exhibits/paris-agreement.webp',
  },
  {
    slug: 'ocean-sanctuary',
    year: 2036,
    hall: 'living-planet',
    title: L('Le sanctuaire des océans', 'The Ocean Sanctuary', 'محمية المحيطات'),
    summary: L(
      'Un tiers des mers du globe devient zone de repos pour la vie marine.',
      'A third of the world’s seas becomes a refuge for marine life.',
      'ثلث بحار العالم يصبح ملاذاً للحياة البحرية.',
    ),
    text: L(
      'Fruit du traité sur la haute mer de 2023, le réseau de sanctuaires est achevé en 2036. Les stocks de poissons remontent, les coraux reprennent et les flottes de pêche suivent désormais des quotas contrôlés par satellite, port par port.',
      'Born from the 2023 High Seas Treaty, the sanctuary network is completed in 2036. Fish stocks rebound, coral recovers, and fishing fleets now follow satellite-monitored quotas, port by port.',
      'بعد معاهدة أعالي البحار لعام 2023، تكتمل شبكة المحميات البحرية سنة 2036. تتعافى الأرصدة السمكية وتستعيد الشعاب المرجانية عافيتها، وتلتزم أساطيل الصيد بحصص ترصدها الأقمار الصناعية ميناءً ميناءً.',
    ),
  },
  {
    slug: 'canopy-grid',
    year: 2041,
    hall: 'living-planet',
    title: L('La ville canopée', 'The Canopy City', 'مدينة المظلّة الخضراء'),
    summary: L(
      'Toits, rues et cours d’école forment une seule canopée qui rafraîchit la ville.',
      'Rooftops, streets and schoolyards join into one canopy that cools the city.',
      'الأسطح والشوارع وساحات المدارس تلتحم في مظلة خضراء واحدة تبرّد المدينة.',
    ),
    text: L(
      'En 2041, les quartiers denses ont troqué l’asphalte contre des toits vivants, des sols qui boivent la pluie et des pergolas photovoltaïques. Les habitants entretiennent ces corridors d’ombre, qui abaissent la température des rues de plusieurs degrés en été.',
      'By 2041, dense districts have traded asphalt for living roofs, sponge pavements and solar pergolas. Residents tend these shade corridors, which lower summer street temperatures by several degrees.',
      'بحلول 2041 استبدلت الأحياء الكثيفة الإسفلت بأسطح حيّة وأرصفة تشرب المطر ومظلات شمسية. يعتني السكان بممرات الظل هذه، فتنخفض حرارة الشوارع صيفاً بضع درجات.',
    ),
    image: '/images/canopy-grid.webp',
  },

  // ───────── 02 · Santé & vivant
  {
    slug: 'crispr-scissors',
    year: 2012,
    hall: 'human-frontier',
    title: L('CRISPR-Cas9, les ciseaux moléculaires', 'CRISPR-Cas9, the Molecular Scissors', 'كريسبر، مقص الجينات'),
    summary: L(
      'Une défense bactérienne devient un outil d’édition du génome d’une précision inédite.',
      'A bacterial defence becomes a genome-editing tool of unprecedented precision.',
      'دفاعٌ بكتيري يتحوّل إلى أداة لتحرير الجينوم بدقة غير مسبوقة.',
    ),
    text: L(
      'En 2012, Emmanuelle Charpentier et Jennifer Doudna montrent qu’un simple ARN guide peut conduire l’enzyme Cas9 vers n’importe quelle séquence d’ADN. Récompensée par le Nobel de chimie 2020, la méthode a ouvert la voie aux premiers traitements de la drépanocytose.',
      'In 2012, Emmanuelle Charpentier and Jennifer Doudna showed that a simple guide RNA can steer the Cas9 enzyme to any DNA sequence. Awarded the 2020 Nobel Prize in Chemistry, the method paved the way for the first sickle-cell treatments.',
      'أثبتت إيمانويل شاربنتييه وجينيفر دودنا سنة 2012 أن شريط RNA موجِّه قادر على قيادة إنزيم Cas9 إلى أي تسلسل في الحمض النووي. نالت الطريقة نوبل الكيمياء 2020، وفتحت الباب أمام أولى علاجات مرض الخلايا المنجلية.',
    ),
    image: '/images/exhibits/crispr-scissors.webp',
  },
  {
    slug: 'mrna-vaccines',
    year: 2020,
    hall: 'human-frontier',
    title: L('Les vaccins à ARN messager', 'mRNA Vaccines', 'لقاحات الرنا المرسال'),
    summary: L(
      'Vingt ans de recherche patiente permettent de concevoir un vaccin en quelques semaines.',
      'Two decades of patient research make it possible to design a vaccine in weeks.',
      'عقدان من البحث الصبور يتيحان تصميم لقاح في أسابيع.',
    ),
    text: L(
      'Katalin Karikó et Drew Weissman découvrent en 2005 qu’une modification chimique rend l’ARN messager tolérable par l’organisme. En 2020, cette avancée permet de produire des vaccins contre le Covid-19 en moins d’un an ; elle leur vaut le Nobel de médecine 2023.',
      'Katalin Karikó and Drew Weissman found in 2005 that a chemical tweak makes messenger RNA tolerable to the body. In 2020 that insight yielded Covid-19 vaccines in under a year, earning them the 2023 Nobel Prize in Medicine.',
      'اكتشفت كاتالين كاريكو ودرو وايسمان سنة 2005 أن تعديلاً كيميائياً يجعل الرنا المرسال مقبولاً لدى الجسم. وفي 2020 أثمر ذلك لقاحات ضد كوفيد-19 في أقل من عام، ونال الباحثان بفضله نوبل الطب 2023.',
    ),
    image: '/images/exhibits/mrna-vaccines.webp',
  },
  {
    slug: 'cell-atlas',
    year: 2037,
    hall: 'human-frontier',
    title: L('L’Atlas des cellules humaines', 'The Human Cell Atlas', 'أطلس الخلايا البشرية'),
    summary: L(
      'Chaque type de cellule du corps est cartographié et consultable librement.',
      'Every cell type in the body is mapped and openly searchable.',
      'كل أنواع خلايا الجسم مرسومة على خريطة مفتوحة لمن شاء.',
    ),
    text: L(
      'Achevé en 2037, l’atlas décrit des dizaines de milliers d’états cellulaires, de l’embryon au grand âge. Un médecin y compare le tissu d’un patient à une référence mondiale et repère une maladie des années avant les premiers symptômes.',
      'Completed in 2037, the atlas describes tens of thousands of cellular states, from embryo to old age. A physician can compare a patient’s tissue with a global reference and spot disease years before symptoms appear.',
      'اكتمل الأطلس سنة 2037، ويصف عشرات الآلاف من الحالات الخلوية منذ الجنين حتى الشيخوخة. يقارن الطبيب نسيج مريضه بمرجع عالمي فيرصد المرض قبل سنوات من ظهور أعراضه.',
    ),
  },

  // ───────── 03 · Savoir & calcul
  {
    slug: 'higgs-boson',
    year: 2012,
    hall: 'intelligence',
    title: L('Le boson de Higgs', 'The Higgs Boson', 'بوزون هيغز'),
    summary: L(
      'Au CERN, quarante-huit ans de quête s’achèvent par un signal à 125 GeV.',
      'At CERN, a forty-eight-year quest ends with a signal at 125 GeV.',
      'في سيرن تنتهي رحلة بحث دامت ثمانية وأربعين عاماً بإشارة عند 125 غيغا إلكترون فولت.',
    ),
    text: L(
      'Le 4 juillet 2012, les expériences ATLAS et CMS annoncent la découverte de la particule qui explique l’origine de la masse des particules élémentaires. Des milliers de chercheurs de plus de cent nationalités ont travaillé autour d’un anneau de 27 kilomètres.',
      'On 4 July 2012, the ATLAS and CMS experiments announced the particle that explains how elementary particles acquire mass. Thousands of researchers from over a hundred nationalities worked around a 27-kilometre ring.',
      'في الرابع من يوليو 2012 أعلنت تجربتا ATLAS وCMS اكتشاف الجسيم الذي يفسّر كيف تكتسب الجسيمات الأولية كتلتها. عمل آلاف الباحثين من أكثر من مئة جنسية حول حلقة طولها 27 كيلومتراً.',
    ),
    image: '/images/exhibits/higgs-boson.webp',
  },
  {
    slug: 'alphafold',
    year: 2021,
    hall: 'intelligence',
    title: L('AlphaFold et les protéines', 'AlphaFold and the Protein Puzzle', 'ألفافولد وأحجية البروتينات'),
    summary: L(
      'Une IA prédit la forme de plus de 200 millions de protéines.',
      'An AI predicts the shape of over 200 million proteins.',
      'ذكاء اصطناعي يتنبأ بشكل أكثر من 200 مليون بروتين.',
    ),
    text: L(
      'Déterminer la forme d’une protéine pouvait exiger des années de laboratoire. En 2021, DeepMind et l’EMBL-EBI ouvrent une base publique de prédictions, aujourd’hui utilisée par des millions de chercheurs ; ses concepteurs reçoivent le Nobel de chimie 2024.',
      'Working out a protein’s shape once took years of lab work. In 2021, DeepMind and EMBL-EBI opened a public database of predictions, now used by millions of researchers; its creators received the 2024 Nobel Prize in Chemistry.',
      'كان تحديد شكل بروتين واحد يستغرق سنوات من العمل المخبري. وفي 2021 أتاحت ديب مايند ومعهد EMBL-EBI قاعدة بيانات مفتوحة للتنبؤات يستعملها اليوم ملايين الباحثين، ونال مبتكروها نوبل الكيمياء 2024.',
    ),
    image: '/images/exhibits/alphafold.webp',
  },
  {
    slug: 'open-translator',
    year: 2033,
    hall: 'intelligence',
    title: L('Le traducteur des langues menacées', 'The Translator of Endangered Languages', 'مترجم اللغات المهددة'),
    summary: L(
      'Une IA ouverte apprend, avec leurs locuteurs, des centaines de langues en danger.',
      'An open AI learns hundreds of endangered languages alongside their speakers.',
      'ذكاء اصطناعي مفتوح يتعلم مع أهلها مئات اللغات المهددة بالزوال.',
    ),
    text: L(
      'En 2033, des communautés de locuteurs enregistrent leurs contes, leurs proverbes et leurs recettes. Les modèles qui en naissent restent la propriété de ces communautés ; ils traduisent, enseignent aux enfants et empêchent des langues de s’éteindre avec leur dernière génération.',
      'In 2033, speaker communities record their tales, proverbs and recipes. The models trained on them remain community property; they translate, teach children, and keep languages from dying with their last generation.',
      'في 2033 تسجّل جماعات المتحدثين حكاياتها وأمثالها ووصفاتها. تبقى النماذج المتولدة عنها ملكاً لهذه الجماعات؛ تترجم وتعلّم الصغار وتمنع اللغات من الانطفاء مع آخر أجيالها.',
    ),
  },

  // ───────── 04 · Cosmos
  {
    slug: 'gravitational-waves',
    year: 2016,
    hall: 'cosmos',
    title: L('Les ondes gravitationnelles', 'Gravitational Waves', 'الموجات الثقالية'),
    summary: L(
      'Un siècle après Einstein, LIGO entend la collision de deux trous noirs.',
      'A century after Einstein, LIGO hears two black holes collide.',
      'بعد قرن من أينشتاين، يلتقط ليغو صدى اصطدام ثقبين أسودين.',
    ),
    text: L(
      'Détecté le 14 septembre 2015 et annoncé en février 2016, le signal est une déformation de l’espace-temps mille fois plus petite qu’un proton. Pour la première fois, l’humanité n’observe plus seulement le cosmos : elle l’écoute.',
      'Detected on 14 September 2015 and announced in February 2016, the signal was a distortion of spacetime a thousand times smaller than a proton. For the first time, humanity did not merely watch the cosmos: it listened to it.',
      'رُصدت الإشارة في 14 سبتمبر 2015 وأُعلن عنها في فبراير 2016، وكانت تشوهاً في نسيج الزمكان أصغر بألف مرة من البروتون. ولأول مرة لم تكتفِ البشرية بمراقبة الكون، بل أصغت إليه.',
    ),
    image: '/images/exhibits/gravitational-waves.webp',
  },
  {
    slug: 'first-black-hole-image',
    year: 2019,
    hall: 'cosmos',
    title: L('Le premier portrait d’un trou noir', 'The First Portrait of a Black Hole', 'أول صورة لثقب أسود'),
    summary: L(
      'Huit radiotélescopes synchronisés dessinent l’ombre de M87*.',
      'Eight synchronised radio telescopes trace the shadow of M87*.',
      'ثمانية مقاريب راديوية متزامنة ترسم ظل الثقب الأسود في M87.',
    ),
    text: L(
      'Le 10 avril 2019, l’Event Horizon Telescope dévoile l’anneau lumineux entourant un trou noir de 6,5 milliards de masses solaires, à 55 millions d’années-lumière. La Terre entière a servi de télescope, reliée par des horloges atomiques.',
      'On 10 April 2019, the Event Horizon Telescope revealed the glowing ring around a black hole of 6.5 billion solar masses, 55 million light-years away. The whole Earth served as one telescope, linked by atomic clocks.',
      'في العاشر من أبريل 2019 كشف تلسكوب أفق الحدث الحلقة المضيئة حول ثقب أسود تبلغ كتلته 6.5 مليار كتلة شمسية على بعد 55 مليون سنة ضوئية. صارت الأرض كلها مقراباً واحداً تربط أطرافه ساعات ذرية.',
    ),
    image: '/images/exhibits/first-black-hole-image.webp',
  },
  {
    slug: 'webb-first-light',
    year: 2022,
    hall: 'cosmos',
    title: L('Les premières images de Webb', 'Webb’s First Images', 'أولى صور جيمس ويب'),
    summary: L(
      'Un miroir doré de 6,5 mètres sonde l’Univers en infrarouge.',
      'A 6.5-metre golden mirror probes the Universe in infrared.',
      'مرآة ذهبية بقطر 6.5 أمتار تستكشف الكون بالأشعة تحت الحمراء.',
    ),
    text: L(
      'En juillet 2022, le champ profond SMACS 0723 montre des milliers de galaxies dans une portion de ciel grande comme un grain de sable au bout du bras. Placé à 1,5 million de kilomètres de la Terre, Webb lit la lumière des premières galaxies.',
      'In July 2022, the SMACS 0723 deep field revealed thousands of galaxies in a patch of sky the size of a grain of sand at arm’s length. Stationed 1.5 million kilometres from Earth, Webb reads the light of the earliest galaxies.',
      'في يوليو 2022 أظهر الحقل العميق SMACS 0723 آلاف المجرات في بقعة من السماء بحجم حبة رمل على بعد ذراع. ومن موقعه على بعد 1.5 مليون كيلومتر عن الأرض، يقرأ ويب ضوء أقدم المجرات.',
    ),
    image: '/images/exhibits/webb-first-light.webp',
  },

  // ───────── 05 · Villes & communs
  {
    slug: 'rain-libraries',
    year: 2034,
    hall: 'civilization',
    title: L('Les bibliothèques de pluie', 'The Rain Libraries', 'مكتبات المطر'),
    summary: L(
      'Les citernes de quartier deviennent des salles de lecture sous verrière.',
      'Neighbourhood cisterns become reading rooms beneath glass roofs.',
      'صهاريج الأحياء تتحول إلى قاعات قراءة تحت أسقف زجاجية.',
    ),
    text: L(
      'En 2034, plusieurs villes méditerranéennes ouvrent leurs citernes au public. Sous une verrière qui recueille l’averse, on lit, on étudie la nappe locale et l’on décide ensemble de l’usage de l’eau du quartier.',
      'In 2034, several Mediterranean cities open their cisterns to the public. Beneath a glass roof that gathers the rain, people read, study the local water table and jointly decide how the neighbourhood’s water is used.',
      'في 2034 تفتح مدن متوسطية عدة صهاريجها للجمهور. تحت سقف زجاجي يجمع الأمطار، يقرأ الناس ويدرسون المياه الجوفية المحلية ويقررون معاً كيف يُستعمل ماء الحي.',
    ),
    image: '/images/rain-libraries.webp',
  },
  {
    slug: 'fifteen-minute-city',
    year: 2020,
    hall: 'civilization',
    title: L('La ville du quart d’heure', 'The 15-Minute City', 'مدينة الربع ساعة'),
    summary: L(
      'Tout l’essentiel du quotidien à quinze minutes à pied ou à vélo.',
      'Everything daily life needs, fifteen minutes away on foot or by bike.',
      'كل حاجات اليوم على بعد ربع ساعة سيراً أو بالدراجة.',
    ),
    text: L(
      'Théorisée par l’urbaniste Carlos Moreno, l’idée inspire dès 2020 la politique de Paris : écoles, commerces, soins et espaces verts à proximité. Elle réduit les trajets contraints et redonne la rue aux piétons et aux enfants.',
      'Theorised by urbanist Carlos Moreno, the idea shaped Paris policy from 2020: schools, shops, healthcare and green space close by. It cuts forced commutes and gives streets back to pedestrians and children.',
      'صاغ المخطِّط العمراني كارلوس مورينو هذه الفكرة، وبدأت تُلهم سياسة باريس منذ 2020: مدارس ومتاجر ورعاية صحية ومساحات خضراء في المتناول. تقلّ الرحلات الاضطرارية وتعود الشوارع إلى المشاة والأطفال.',
    ),
  },
  {
    slug: 'seine-swimming',
    year: 2025,
    hall: 'civilization',
    title: L('La Seine redevient baignable', 'Swimming in the Seine Again', 'السباحة في نهر السين من جديد'),
    summary: L(
      'Un siècle après l’interdiction, on se baigne à nouveau dans la Seine, à Paris.',
      'A century after the ban, Parisians swim in the Seine again.',
      'بعد قرن من المنع، يسبح الباريسيون في السين مجدداً.',
    ),
    text: L(
      'Après plus d’un milliard d’euros investis dans l’assainissement, la Seine accueille les épreuves de natation des Jeux de 2024 puis, à l’été 2025, trois sites de baignade ouverts au public. Un fleuve urbain a retrouvé son usage populaire.',
      'After over a billion euros invested in cleaning it up, the Seine hosted the 2024 Games’ swimming events and, in summer 2025, opened three public bathing sites. An urban river regained its popular use.',
      'بعد استثمار أكثر من مليار يورو في التنظيف، استضاف نهر السين مسابقات السباحة في ألعاب 2024، ثم فتح صيف 2025 ثلاثة مواقع للسباحة أمام الجمهور. استعاد نهر مديني وظيفته الشعبية.',
    ),
  },

  // ───────── 06 · Humanité
  {
    slug: 'open-school',
    year: 2038,
    hall: 'humanity',
    title: L('L’école ouverte', 'The Open School', 'المدرسة المفتوحة'),
    summary: L(
      'Des cours libres, multilingues et utilisables hors ligne, au service des enseignants.',
      'Free, multilingual courses that work offline, in service of teachers.',
      'مقررات حرة متعددة اللغات تعمل دون اتصال، في خدمة المعلّمين.',
    ),
    text: L(
      'En 2038, des bibliothèques solaires de village synchronisent cours, simulations et ateliers dans des dizaines de langues. Aucun enfant n’est arrêté par le prix d’un manuel ou la faiblesse d’une connexion ; l’enseignant reste au centre.',
      'In 2038, solar-powered village libraries sync courses, simulations and workshops in dozens of languages. No child is held back by the price of a textbook or a weak connection; the teacher stays at the centre.',
      'في 2038 تزامن مكتبات القرى العاملة بالطاقة الشمسية مقررات ومحاكاة وورشاً بعشرات اللغات. لا يعيق طفلاً ثمنُ كتاب أو ضعفُ اتصال، ويظل المعلّم محور العملية.',
    ),
  },
  {
    slug: 'africa-polio-free',
    year: 2020,
    hall: 'humanity',
    title: L('L’Afrique libérée de la polio sauvage', 'Africa Free of Wild Polio', 'أفريقيا خالية من شلل الأطفال البري'),
    summary: L(
      'Le continent est certifié exempt de poliovirus sauvage en 2020.',
      'The continent is certified free of wild poliovirus in 2020.',
      'اعتماد القارة خالية من فيروس شلل الأطفال البري سنة 2020.',
    ),
    text: L(
      'Le 25 août 2020, l’OMS certifie la Région africaine exempte de poliovirus sauvage. Vaccinateurs de terrain, agents communautaires et familles ont porté cette victoire, après des décennies d’effort et la vaccination de centaines de millions d’enfants.',
      'On 25 August 2020, the WHO certified the African Region free of wild poliovirus. Field vaccinators, community workers and families carried the victory after decades of effort and hundreds of millions of children vaccinated.',
      'في 25 أغسطس 2020 اعتمدت منظمة الصحة العالمية الإقليم الأفريقي خالياً من فيروس شلل الأطفال البري. حمل هذا الانتصار مُلقِّحون ميدانيون وعاملون مجتمعيون وأسر، بعد عقود من الجهد وتطعيم مئات الملايين من الأطفال.',
    ),
  },
  {
    slug: 'citizen-science',
    year: 2007,
    hall: 'humanity',
    title: L('Galaxy Zoo et la science citoyenne', 'Galaxy Zoo and Citizen Science', 'غالاكسي زو والعلم المواطِن'),
    summary: L(
      'Des volontaires du monde entier classent des galaxies à côté des astronomes.',
      'Volunteers worldwide classify galaxies alongside astronomers.',
      'متطوعون من أنحاء العالم يصنّفون المجرات إلى جانب الفلكيين.',
    ),
    text: L(
      'Lancé en 2007, Galaxy Zoo invite le public à classer des images de galaxies. Plus de cent mille volontaires ont répondu, et leurs observations ont donné lieu à des dizaines d’articles scientifiques et à la découverte d’objets inconnus.',
      'Launched in 2007, Galaxy Zoo invited the public to classify galaxy images. Over a hundred thousand volunteers responded, and their observations led to dozens of scientific papers and the discovery of unknown objects.',
      'أُطلق مشروع غالاكسي زو سنة 2007 ودعا الجمهور إلى تصنيف صور المجرات. استجاب له أكثر من مئة ألف متطوع، وأثمرت ملاحظاتهم عشرات الأبحاث العلمية واكتشاف أجرام مجهولة.',
    ),
  },

  // ───────── 07 · Matière & énergie
  {
    slug: 'nif-fusion-ignition',
    year: 2022,
    hall: 'matter-energy',
    title: L('L’ignition par fusion', 'Fusion Ignition', 'الإشعال بالاندماج النووي'),
    summary: L(
      'Pour la première fois, une réaction de fusion libère plus d’énergie que le laser n’en apporte.',
      'For the first time, a fusion reaction releases more energy than the lasers delivered.',
      'لأول مرة يُطلق تفاعل اندماج طاقة أكثر مما نقلته أشعة الليزر.',
    ),
    text: L(
      'Le 5 décembre 2022, au Lawrence Livermore National Laboratory, 192 faisceaux laser compriment une capsule de combustible : 2,05 mégajoules entrent, 3,15 en sortent. Une preuve de principe scientifique ; la production d’électricité reste à construire.',
      'On 5 December 2022 at Lawrence Livermore National Laboratory, 192 laser beams compressed a fuel capsule: 2.05 megajoules in, 3.15 out. A scientific proof of principle; generating electricity remains to be built.',
      'في الخامس من ديسمبر 2022 ضغطت 192 حزمة ليزر كبسولة وقود في مختبر لورنس ليفرمور: دخلت 2.05 ميغاجول وخرجت 3.15. إنه إثبات علمي للمبدأ، أما توليد الكهرباء فما زال ورشة قائمة.',
    ),
    image: '/images/exhibits/nif-fusion-ignition.webp',
  },
  {
    slug: 'mushroom-walls',
    year: 2042,
    hall: 'matter-energy',
    title: L('Les murs de mycélium', 'Mycelium Walls', 'جدران الميسيليوم'),
    summary: L(
      'Des briques cultivées à partir de champignons remplacent le ciment dans l’isolation.',
      'Bricks grown from fungi replace cement in insulation.',
      'طوب تنمّيه الفطريات يحلّ محل الإسمنت في العزل.',
    ),
    text: L(
      'En 2042, une partie des bâtiments neufs est isolée avec des panneaux cultivés : des résidus agricoles liés par du mycélium. Légers, résistants au feu et compostables en fin de vie, ils réduisent fortement l’énergie dépensée à cuire briques et ciment.',
      'By 2042, much new construction is insulated with grown panels: farm residues bound by mycelium. Light, fire-resistant and compostable at end of life, they sharply cut the energy spent firing bricks and cement.',
      'بحلول 2042 يُعزل جانب كبير من المباني الجديدة بألواح مزروعة من بقايا المحاصيل تربطها خيوط الميسيليوم. إنها خفيفة ومقاومة للحريق وقابلة للتحلل، وتخفّض كثيراً الطاقة المهدورة في حرق الطوب والإسمنت.',
    ),
    image: '/images/exhibits/mushroom-walls.webp',
  },
  {
    slug: 'sahel-solar-commons',
    year: 2024,
    hall: 'matter-energy',
    title: L('Les mini-réseaux solaires villageois', 'Village Solar Microgrids', 'الشبكات الشمسية الصغيرة في القرى'),
    summary: L(
      'Des villages produisent et gèrent eux-mêmes leur électricité.',
      'Villages produce and manage their own electricity.',
      'قرى تنتج كهرباءها وتديرها بنفسها.',
    ),
    text: L(
      'En Afrique et en Asie du Sud, la chute du prix des panneaux et des batteries permet à des coopératives locales d’alimenter écoles, dispensaires et pompes à eau. Formés sur place, les techniciens du village assurent l’entretien.',
      'Across Africa and South Asia, falling panel and battery prices let local cooperatives power schools, clinics and water pumps. Technicians trained on site keep the systems running.',
      'في أفريقيا وجنوب آسيا أتاح انخفاض أسعار الألواح والبطاريات لتعاونيات محلية تشغيل المدارس والمستوصفات ومضخات المياه. ويتولى فنيون مدرَّبون من القرية نفسها الصيانة.',
    ),
    image: '/images/exhibits/sahel-solar-commons.webp',
  },

  // ───────── 08 · Cabinet de curiosités
  {
    slug: 'plastic-eating-bacteria',
    year: 2016,
    hall: 'curiosities',
    title: L('La bactérie qui mange le plastique', 'The Plastic-Eating Bacterium', 'البكتيريا آكلة البلاستيك'),
    summary: L(
      'Découverte dans un site de recyclage japonais, elle digère le PET.',
      'Found at a Japanese recycling site, it digests PET.',
      'اكتُشفت في موقع لإعادة التدوير في اليابان وتهضم البلاستيك PET.',
    ),
    text: L(
      'En 2016, des chercheurs japonais isolent Ideonella sakaiensis, une bactérie capable de se nourrir de PET. L’enzyme qu’elle produit a depuis été améliorée en laboratoire : un hasard heureux qui nourrit l’espoir de recycler le plastique autrement.',
      'In 2016, Japanese researchers isolated Ideonella sakaiensis, a bacterium that feeds on PET. The enzyme it makes has since been engineered for better performance: a happy accident that fuels hope of recycling plastic differently.',
      'في 2016 عزل باحثون يابانيون بكتيريا Ideonella sakaiensis القادرة على التغذّي بالبلاستيك PET. وقد جرى منذ ذلك الحين تحسين الإنزيم الذي تنتجه في المختبر: مصادفة سعيدة تغذّي الأمل بإعادة تدوير البلاستيك بطريقة مختلفة.',
    ),
  },
  {
    slug: 'sky-umbrella',
    year: 2031,
    hall: 'curiosities',
    title: L('Le parapluie qui lit le ciel', 'The Umbrella That Reads the Sky', 'المظلة التي تقرأ السماء'),
    summary: L(
      'Inventé dans un atelier de quartier, il s’ouvre seul avant l’averse.',
      'Invented in a neighbourhood workshop, it opens by itself before the shower.',
      'اخترعتها ورشة حيّ، وتنفتح وحدها قبل هطول المطر.',
    ),
    text: L(
      'Présenté au concours Lépine 2031, ce parapluie capte la pression et l’humidité de l’air et s’ouvre quelques secondes avant la première goutte. Sa conceptrice l’a réparé et amélioré dix fois dans un café-atelier avant de publier ses plans librement.',
      'Shown at the 2031 Concours Lépine, this umbrella senses air pressure and humidity and opens seconds before the first drop. Its designer repaired and refined it ten times in a repair café before publishing the plans openly.',
      'عُرضت هذه المظلة في مسابقة لوبين 2031، وهي تستشعر ضغط الهواء ورطوبته فتنفتح قبل أول قطرة بثوانٍ. أصلحتها مصمّمتها وطوّرتها عشر مرات في مقهى للإصلاح قبل أن تنشر مخططاتها للجميع.',
    ),
  },
  {
    slug: 'sock-machine',
    year: 2039,
    hall: 'curiosities',
    title: L('La machine à réunir les chaussettes', 'The Odd-Sock Reunion Machine', 'آلة لمّ شمل الجوارب'),
    summary: L(
      'Une borne de quartier retrouve la jumelle de chaque chaussette orpheline.',
      'A neighbourhood kiosk finds the twin of every lonely sock.',
      'كشك في الحي يعثر على توأم كل جورب وحيد.',
    ),
    text: L(
      'Clin d’œil aux inventeurs du concours Lépine : en 2039, une borne en laiton et en chêne apparie les chaussettes d’un immeuble entier par vision optique. Ce qui reste devient du fil isolant ou des marionnettes pour l’école du quartier.',
      'A nod to the Lépine inventors: in 2039, a brass-and-oak kiosk matches the socks of an entire apartment block by optical vision. What remains becomes insulating yarn or puppets for the local school.',
      'تحية لمخترعي مسابقة لوبين: في 2039 يطابق كشك من النحاس والبلوط جوارب عمارة كاملة بالرؤية الحاسوبية. وما يتبقى يُحوَّل إلى خيط عازل أو دمى لمدرسة الحي.',
    ),
  },
]

export const exhibits: Exhibit[] = [...baseExhibits, ...extraExhibits].map((e) => ({
  ...e,
  image: e.image ?? `/images/exhibits/${e.slug}.webp`,
  credit: e.credit ?? CREDITS[e.slug]?.credit,
  license: e.license ?? CREDITS[e.slug]?.license,
}))

export interface Tour {
  id: string
  title: Tri
  desc: Tri
  stops: string[]
}

export const tours: Tour[] = [
  {
    id: 'universe',
    title: L('Écouter l’Univers', 'Listening to the Universe', 'الإصغاء إلى الكون'),
    desc: L(
      'De la particule la plus petite à l’ombre d’un trou noir : cinq étapes pour comprendre comment on interroge l’invisible.',
      'From the smallest particle to a black hole’s shadow: five stops on how we question the invisible.',
      'من أصغر الجسيمات إلى ظلّ ثقب أسود: خمس محطات لفهم كيف نستجوب ما لا يُرى.',
    ),
    stops: ['higgs-boson', 'gravitational-waves', 'first-black-hole-image', 'webb-first-light', 'citizen-science'],
  },
  {
    id: 'care',
    title: L('Soigner le vivant', 'Healing the Living', 'علاج الحي'),
    desc: L(
      'Des outils moléculaires à l’atlas des cellules : vingt ans qui ont changé la façon de soigner.',
      'From molecular tools to the cell atlas: twenty years that changed how we care.',
      'من الأدوات الجزيئية إلى أطلس الخلايا: عشرون عاماً غيّرت طريقة العلاج.',
    ),
    stops: ['ips-cells', 'crispr-scissors', 'mrna-vaccines', 'malaria-vaccine', 'africa-polio-free', 'alphafold', 'cell-atlas'],
  },
  {
    id: 'earth',
    title: L('Habiter la Terre', 'Living on Earth', 'السكن على الأرض'),
    desc: L(
      'Climat, eau, ombre, proximité : comment villes et États ont appris à vivre dans leurs limites.',
      'Climate, water, shade, proximity: how cities and nations learned to live within their limits.',
      'المناخ والماء والظل والقرب: كيف تعلّمت المدن والدول أن تعيش في حدود طاقتها.',
    ),
    stops: ['paris-agreement', 'seine-swimming', 'fifteen-minute-city', 'rain-libraries', 'canopy-grid', 'ocean-sanctuary'],
  },
  {
    id: 'invent',
    title: L('Inventer autrement', 'Inventing Differently', 'الاختراع بطريقة أخرى'),
    desc: L(
      'Fusion, soleil, champignons, bactéries et idées de concours Lépine : l’ingéniosité sous toutes ses formes.',
      'Fusion, sunlight, fungi, bacteria and Lépine-style ideas: ingenuity in all its forms.',
      'الاندماج والشمس والفطريات والبكتيريا وأفكار مسابقة لوبين: الإبداع بكل صوره.',
    ),
    stops: ['nif-fusion-ignition', 'sahel-solar-commons', 'mushroom-walls', 'plastic-eating-bacteria', 'sky-umbrella', 'sock-machine'],
  },
  {
    id: 'africa',
    title: L('L’Afrique invente', 'Africa Invents', 'أفريقيا تبتكر'),
    desc: L(
      'Terres restaurées, argent mobile, drones médicaux, vaccins et électricité de village : des solutions pensées sur le continent.',
      'Restored land, mobile money, medical drones, vaccines and village power: solutions shaped on the continent.',
      'أراضٍ مستصلحة ومال عبر الهاتف ومسيّرات طبية ولقاحات وكهرباء قروية: حلول صُنعت في القارة.',
    ),
    stops: ['great-green-wall', 'mpesa-mobile-money', 'rwanda-blood-drones', 'malaria-vaccine', 'africa-polio-free', 'sahel-solar-commons'],
  },
  {
    id: 'accidents',
    title: L('Hasards heureux', 'Happy Accidents', 'مصادفات سعيدة'),
    desc: L(
      'Un bleu inattendu, un microscope en papier, une bactérie gourmande : quand l’erreur devient une découverte.',
      'An unexpected blue, a paper microscope, a hungry bacterium: when a mistake becomes a discovery.',
      'أزرق غير متوقع ومجهر من الورق وبكتيريا شرهة: حين يتحوّل الخطأ إلى اكتشاف.',
    ),
    stops: ['yinmn-blue', 'foldscope', 'plastic-eating-bacteria', 'sky-umbrella', 'sock-machine', 'museum-of-almosts'],
  },
]

export const isFuture = (e: Exhibit) => e.year > NOW
export const hallOf = (slug: string) => halls.find((h) => h.slug === slug)!
export const getExhibit = (slug: string) => exhibits.find((e) => e.slug === slug)
export const exhibitsOfHall = (slug: string) => exhibits.filter((e) => e.hall === slug).sort((a, b) => a.year - b.year)
export const byYear = () => [...exhibits].sort((a, b) => a.year - b.year)