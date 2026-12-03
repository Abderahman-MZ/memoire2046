import { L } from '@/lib/types'
import type { Exhibit } from './museum'

/* 24 additional works. PAST (≤ 2026) = real facts, check each against its source.
   FUTURE (≥ 2027) = imagined, grounded in current research. */
export const extraExhibits: Exhibit[] = [
  // ───────── 01 · Planète vivante
  {
    slug: 'great-green-wall',
    year: 2007,
    hall: 'living-planet',
    title: L('La Grande Muraille verte', 'The Great Green Wall', 'السور الأخضر العظيم'),
    summary: L(
      'Des pays africains lancent une mosaïque de terres restaurées à travers le Sahel.',
      'African countries launch a mosaic of restored land across the Sahel.',
      'دول أفريقية تطلق فسيفساء من الأراضي المستصلَحة عبر منطقة الساحل.',
    ),
    text: L(
      'Adoptée en 2007 sous l’égide de l’Union africaine, l’initiative combine arbres, cultures et gestion de l’eau pour lutter contre la désertification. Elle est loin d’être achevée : c’est un chantier de longue haleine mené par les communautés locales.',
      'Endorsed in 2007 under the African Union, the initiative combines trees, crops and water management to fight desertification. It is far from finished: a long-term effort led by local communities.',
      'أُقرّت المبادرة سنة 2007 برعاية الاتحاد الأفريقي، وتجمع بين الأشجار والمحاصيل وإدارة المياه لمكافحة التصحر. ولم تكتمل بعد، فهي ورشة طويلة الأمد تقودها المجتمعات المحلية.',
    ),
  },
  {
    slug: 'coral-nurseries',
    year: 2029,
    hall: 'living-planet',
    title: L('Les pépinières de corail', 'The Coral Nurseries', 'مشاتل المرجان'),
    summary: L(
      'Pêcheurs et biologistes replantent des coraux tolérants à la chaleur.',
      'Fishers and biologists replant heat-tolerant corals.',
      'صيادون وعلماء أحياء يعيدون زرع مرجان يتحمل الحرارة.',
    ),
    text: L(
      'En 2029, des pépinières sous-marines gérées par les villages côtiers cultivent des coraux sélectionnés pour résister aux vagues de chaleur. Cela ne remplace pas la baisse des émissions, mais gagne du temps pour les récifs.',
      'By 2029, underwater nurseries run by coastal villages grow corals selected to survive marine heatwaves. It does not replace cutting emissions, but it buys reefs time.',
      'في 2029 تزرع مشاتل تحت الماء تديرها قرى ساحلية مرجاناً منتقى لتحمّل موجات الحر البحرية. لا يغني ذلك عن خفض الانبعاثات، لكنه يمنح الشعاب وقتاً إضافياً.',
    ),
  },
  {
    slug: 'ice-memory',
    year: 2044,
    hall: 'living-planet',
    title: L('Le sanctuaire de la mémoire des glaces', 'The Ice Memory Sanctuary', 'ملاذ ذاكرة الجليد'),
    summary: L(
      'Des carottes de glaciers menacés sont conservées pour les chercheurs de demain.',
      'Cores from threatened glaciers are kept for tomorrow’s researchers.',
      'عيّنات جليدية من أنهار جليدية مهددة تُحفظ لباحثي الغد.',
    ),
    text: L(
      'En 2044, une réserve glacée accueille les carottes prélevées sur des glaciers en train de disparaître, avec les témoignages des habitants des montagnes. Un coffre-fort de climat, ouvert à toutes les équipes du monde.',
      'In 2044, a frozen vault holds cores taken from vanishing glaciers, together with testimonies from mountain communities. A climate safe, open to research teams everywhere.',
      'في 2044 تضم خزانة مجمّدة عيّنات أُخذت من أنهار جليدية تتلاشى، إلى جانب شهادات أهل الجبال. إنها خزنة للمناخ مفتوحة لفرق البحث في العالم.',
    ),
  },

  // ───────── 02 · Santé & vivant
  {
    slug: 'ips-cells',
    year: 2006,
    hall: 'human-frontier',
    title: L('Les cellules iPS', 'Induced Pluripotent Stem Cells', 'الخلايا الجذعية المحفَّزة'),
    summary: L(
      'Quatre gènes suffisent à rajeunir une cellule adulte.',
      'Four genes are enough to rewind an adult cell.',
      'أربعة جينات تكفي لإعادة خلية بالغة إلى الوراء.',
    ),
    text: L(
      'En 2006, Shinya Yamanaka et Kazutoshi Takahashi montrent, sur des cellules de souris, qu’on peut reprogrammer une cellule de peau en cellule souche, sans embryon. Yamanaka reçoit le Nobel de médecine en 2012.',
      'In 2006, Shinya Yamanaka and Kazutoshi Takahashi showed, in mouse cells, that a skin cell can be reprogrammed into a stem cell without using an embryo. Yamanaka received the 2012 Nobel Prize in Medicine.',
      'في 2006 أثبت شينيا ياماناكا وكازوتوشي تاكاهاشي، على خلايا فأر، أن خلية جلد يمكن إعادة برمجتها إلى خلية جذعية دون استعمال جنين. ونال ياماناكا جائزة نوبل في الطب سنة 2012.',
    ),
  },
  {
    slug: 'malaria-vaccine',
    year: 2021,
    hall: 'human-frontier',
    title: L('Le premier vaccin contre le paludisme', 'The First Malaria Vaccine', 'أول لقاح ضد الملاريا'),
    summary: L(
      'L’OMS recommande le vaccin RTS,S pour les enfants des zones les plus touchées.',
      'WHO recommends the RTS,S vaccine for children in the hardest-hit regions.',
      'منظمة الصحة العالمية توصي بلقاح RTS,S للأطفال في أشد المناطق تضرراً.',
    ),
    text: L(
      'Après un programme pilote lancé au Malawi en 2019, puis au Ghana et au Kenya, l’OMS recommande RTS,S le 6 octobre 2021. Un second vaccin, R21, suit en 2023 : deux outils de plus contre une maladie qui tue surtout des enfants africains.',
      'After a pilot launched in Malawi in 2019, then Ghana and Kenya, WHO recommended RTS,S on 6 October 2021. A second vaccine, R21, followed in 2023: two more tools against a disease that mostly kills African children.',
      'بعد برنامج تجريبي بدأ في ملاوي سنة 2019 ثم غانا وكينيا، أوصت المنظمة بلقاح RTS,S في 6 أكتوبر 2021. وتبعه لقاح ثانٍ هو R21 سنة 2023: أداتان إضافيتان ضد مرض يقتل أطفال أفريقيا أساساً.',
    ),
  },
  {
    slug: 'pocket-ultrasound',
    year: 2030,
    hall: 'human-frontier',
    title: L('L’échographe de poche', 'The Pocket Ultrasound', 'جهاز الموجات فوق الصوتية الجيبي'),
    summary: L(
      'Une sage-femme de village voit les complications avant qu’elles ne deviennent graves.',
      'A village midwife spots complications before they turn serious.',
      'قابلة في قرية ترصد المضاعفات قبل أن تصبح خطيرة.',
    ),
    text: L(
      'En 2030, un petit capteur relié à un téléphone, assisté par une IA et validé par un médecin à distance, permet des examens de grossesse dans des dispensaires sans spécialiste. L’outil aide les soignants, il ne les remplace pas.',
      'By 2030, a small probe linked to a phone, assisted by AI and checked by a remote doctor, makes pregnancy scans possible in clinics with no specialist. The tool supports health workers; it does not replace them.',
      'في 2030 يتيح مسبار صغير موصول بهاتف، بمساعدة الذكاء الاصطناعي ومراجعة طبيب عن بُعد، فحص الحمل في مستوصفات بلا اختصاصي. الأداة تدعم العاملين الصحيين ولا تحلّ محلهم.',
    ),
  },

  // ───────── 03 · Savoir & calcul
  {
    slug: 'mpesa-mobile-money',
    year: 2007,
    hall: 'intelligence',
    title: L('M-Pesa, la banque dans un téléphone', 'M-Pesa, the Bank in a Phone', 'إم-بيسا، المصرف في الهاتف'),
    summary: L(
      'Au Kenya, envoyer de l’argent devient un simple SMS.',
      'In Kenya, sending money becomes a simple text message.',
      'في كينيا يصبح إرسال المال رسالة نصية بسيطة.',
    ),
    text: L(
      'Lancé en mars 2007 par Safaricom, M-Pesa permet de payer et de transférer de l’argent avec un téléphone basique, sans compte bancaire. Le modèle a été repris dans de nombreux pays.',
      'Launched in March 2007 by Safaricom, M-Pesa lets people pay and transfer money with a basic phone, with no bank account. The model has since spread to many countries.',
      'أطلقت شركة سفاريكوم خدمة إم-بيسا في مارس 2007، وهي تتيح الدفع وتحويل المال بهاتف بسيط دون حساب مصرفي. وقد انتشر النموذج لاحقاً في بلدان كثيرة.',
    ),
  },
  {
    slug: 'transformer',
    year: 2017,
    hall: 'intelligence',
    title: L('L’architecture Transformer', 'The Transformer Architecture', 'بنية المحوّل'),
    summary: L(
      'Un article de huit chercheurs pose les bases de l’IA générative actuelle.',
      'A paper by eight researchers lays the foundation of today’s generative AI.',
      'ورقة من ثمانية باحثين ترسي أساس الذكاء الاصطناعي التوليدي الحالي.',
    ),
    text: L(
      'En juin 2017, l’article « Attention Is All You Need » introduit une architecture fondée sur le mécanisme d’attention. La plupart des grands modèles de langage actuels en sont issus.',
      'In June 2017, the paper “Attention Is All You Need” introduced an architecture built on the attention mechanism. Most of today’s large language models descend from it.',
      'في يونيو 2017 قدّمت ورقة «الانتباه هو كل ما تحتاجه» بنية قائمة على آلية الانتباه. ومعظم نماذج اللغة الكبيرة اليوم متفرعة منها.',
    ),
  },
  {
    slug: 'offline-tutor',
    year: 2040,
    hall: 'intelligence',
    title: L('Le tuteur hors ligne', 'The Offline Tutor', 'المعلّم دون اتصال'),
    summary: L(
      'Un petit appareil solaire enseigne dans la langue de l’enfant, sans internet.',
      'A small solar device teaches in the child’s own language, with no internet.',
      'جهاز شمسي صغير يعلّم بلغة الطفل دون إنترنت.',
    ),
    text: L(
      'En 2040, un appareil peu coûteux embarque un assistant pédagogique ouvert, entraîné avec des enseignants locaux. Il prépare les exercices et laisse à l’enseignant le dernier mot.',
      'By 2040, an inexpensive device carries an open learning assistant trained with local teachers. It prepares exercises and leaves the teacher with the final word.',
      'في 2040 يحمل جهاز زهيد الثمن مساعداً تعليمياً مفتوحاً دُرّب مع معلمين محليين. يُعدّ التمارين ويترك الكلمة الأخيرة للمعلّم.',
    ),
  },

  // ───────── 04 · Cosmos
  {
    slug: 'philae-comet',
    year: 2014,
    hall: 'cosmos',
    title: L('Philae se pose sur une comète', 'Philae Lands on a Comet', 'فيلة يهبط على مذنّب'),
    summary: L(
      'Premier atterrissage de l’histoire sur un noyau cométaire.',
      'The first landing in history on a comet nucleus.',
      'أول هبوط في التاريخ على نواة مذنّب.',
    ),
    text: L(
      'Le 12 novembre 2014, le module Philae de la mission Rosetta de l’ESA se pose sur la comète 67P/Tchourioumov-Guérassimenko. Il rebondit, puis transmet pendant environ soixante heures avant de manquer d’énergie.',
      'On 12 November 2014, the Philae lander of ESA’s Rosetta mission touched down on comet 67P/Churyumov–Gerasimenko. It bounced, then transmitted for about sixty hours before running out of power.',
      'في 12 نوفمبر 2014 هبط المسبار فيلة التابع لمهمة روزيتا الأوروبية على المذنّب 67P. ارتدّ ثم أرسل بياناته نحو ستين ساعة قبل أن تنفد طاقته.',
    ),
  },
  {
    slug: 'artemis-ii',
    year: 2026,
    hall: 'cosmos',
    title: L('Artemis II autour de la Lune', 'Artemis II Around the Moon', 'أرتميس 2 حول القمر'),
    summary: L(
      'Des humains retournent à proximité de la Lune pour la première fois depuis 1972.',
      'Humans return to the Moon’s vicinity for the first time since 1972.',
      'بشر يعودون إلى جوار القمر لأول مرة منذ 1972.',
    ),
    text: L(
      'En avril 2026, quatre astronautes survolent la Lune à bord d’Orion, lors d’une mission d’une dizaine de jours. C’est la première mission habitée de ce type depuis Apollo 17. À recouper avec la NASA avant publication.',
      'In April 2026, four astronauts flew around the Moon aboard Orion on a mission of about ten days. It is the first crewed mission of its kind since Apollo 17. Cross-check with NASA before publishing.',
      'في أبريل 2026 حلّق أربعة روّاد حول القمر على متن أوريون في مهمة دامت نحو عشرة أيام، وهي أول مهمة مأهولة من نوعها منذ أبولو 17. يُنصح بمطابقتها مع ناسا قبل النشر.',
    ),
  },
  {
    slug: 'lunar-village',
    year: 2046,
    hall: 'cosmos',
    title: L('Le village scientifique lunaire', 'The Lunar Science Village', 'القرية العلمية القمرية'),
    summary: L(
      'Une petite base internationale accueille des équipes qui se relaient.',
      'A small international base hosts rotating crews.',
      'قاعدة دولية صغيرة تستقبل طواقم تتناوب عليها.',
    ),
    text: L(
      'En 2046, quelques modules recyclent l’eau, produisent leur énergie au soleil et hébergent des chercheurs pour de longs séjours. Rien d’une ville : un camp de base, comme ceux de l’Antarctique.',
      'By 2046, a few modules recycle water, make solar power and house researchers on long stays. Nothing like a city: a base camp, like the Antarctic stations.',
      'في 2046 تعيد وحدات قليلة تدوير الماء وتنتج الطاقة الشمسية وتؤوي باحثين لإقامات طويلة. ليست مدينة، بل مخيم قاعدة كمحطات القارة القطبية.',
    ),
  },

  // ───────── 05 · Villes & communs
  {
    slug: 'rwanda-blood-drones',
    year: 2016,
    hall: 'civilization',
    title: L('Des drones qui livrent du sang', 'Drones That Deliver Blood', 'مسيّرات تنقل الدم'),
    summary: L(
      'Au Rwanda, un service national livre produits sanguins et médicaments par les airs.',
      'In Rwanda, a national service delivers blood products and medicines by air.',
      'في رواندا خدمة وطنية تنقل منتجات الدم والأدوية جواً.',
    ),
    text: L(
      'Lancé en octobre 2016 avec la société Zipline, le service rejoint des dispensaires isolés en un temps bien plus court que par la route. Une innovation logistique née d’un besoin très concret.',
      'Launched in October 2016 with the company Zipline, the service reaches remote clinics far faster than by road. A logistics innovation born from a very concrete need.',
      'أُطلقت الخدمة في أكتوبر 2016 مع شركة زيبلاين، وتصل إلى مستوصفات نائية أسرع بكثير من الطريق البري. ابتكار لوجستي وُلد من حاجة ملموسة.',
    ),
  },
  {
    slug: 'repair-commons',
    year: 2030,
    hall: 'civilization',
    title: L('Les ateliers communs de réparation', 'The Repair Commons', 'ورش الإصلاح المشتركة'),
    summary: L(
      'Réparer devient un service public, comme une bibliothèque.',
      'Repair becomes a public service, like a library.',
      'يصبح الإصلاح خدمة عامة كالمكتبة.',
    ),
    text: L(
      'En 2030, chaque quartier a un atelier où l’on prête des outils et des imprimantes 3D et où des retraités, des étudiants et des artisans réparent ensemble. Les plans des pièces de rechange sont publics.',
      'By 2030, every neighbourhood has a workshop that lends tools and 3D printers, where retirees, students and craftspeople repair things together. Spare-part designs are public.',
      'في 2030 يملك كل حي ورشة تُعير الأدوات والطابعات ثلاثية الأبعاد، حيث يصلح المتقاعدون والطلاب والحرفيون معاً. وتصاميم قطع الغيار متاحة للجميع.',
    ),
  },
  {
    slug: 'dark-sky-cities',
    year: 2044,
    hall: 'civilization',
    title: L('Les villes aux étoiles', 'Cities Under the Stars', 'مدن تحت النجوم'),
    summary: L(
      'Un éclairage plus doux rend la Voie lactée visible depuis la ville.',
      'Softer lighting makes the Milky Way visible from the city.',
      'إضاءة أخف تجعل درب التبانة مرئياً من المدينة.',
    ),
    text: L(
      'En 2044, des lampadaires dirigés vers le sol, qui s’intensifient au passage des piétons, réduisent la pollution lumineuse. Les oiseaux migrateurs retrouvent leurs repères et les enfants revoient les étoiles.',
      'By 2044, downward-facing streetlights that brighten as people pass cut light pollution. Migrating birds regain their bearings and children see the stars again.',
      'في 2044 تقلّل مصابيح موجّهة نحو الأرض، تشتد عند مرور المشاة، التلوث الضوئي. تستعيد الطيور المهاجرة وجهتها ويرى الأطفال النجوم من جديد.',
    ),
  },

  // ───────── 06 · Humanité
  {
    slug: 'chile-miners',
    year: 2010,
    hall: 'humanity',
    title: L('Les 33 mineurs du Chili', 'The 33 Miners of Chile', 'عمال المناجم الـ33 في تشيلي'),
    summary: L(
      'Soixante-neuf jours sous terre, puis tous remontent vivants.',
      'Sixty-nine days underground, then all come up alive.',
      'تسعة وستون يوماً تحت الأرض ثم يصعد الجميع أحياء.',
    ),
    text: L(
      'Piégés à la mine de San José le 5 août 2010, les 33 mineurs sont remontés le 13 octobre, au terme d’une opération associant ingénieurs, médecins et secouristes de plusieurs pays.',
      'Trapped at the San José mine on 5 August 2010, the 33 miners were brought up on 13 October, after an operation involving engineers, doctors and rescuers from several countries.',
      'حُوصر العمال الـ33 في منجم سان خوسيه يوم 5 أغسطس 2010، وانتُشلوا يوم 13 أكتوبر بعد عملية شارك فيها مهندسون وأطباء وعناصر إنقاذ من دول عدة.',
    ),
  },
  {
    slug: 'marrakesh-treaty',
    year: 2013,
    hall: 'humanity',
    title: L('Le Traité de Marrakech', 'The Marrakesh Treaty', 'معاهدة مراكش'),
    summary: L(
      'Les livres deviennent accessibles aux personnes aveugles et malvoyantes.',
      'Books become accessible to blind and visually impaired people.',
      'الكتب تصبح متاحة للمكفوفين وضعاف البصر.',
    ),
    text: L(
      'Adopté le 27 juin 2013, ce traité de l’OMPI autorise la production et l’échange d’exemplaires adaptés (braille, audio, gros caractères) au-delà des frontières. Un progrès discret, essentiel pour l’accès à la lecture.',
      'Adopted on 27 June 2013, this WIPO treaty allows adapted copies (braille, audio, large print) to be made and shared across borders. A quiet advance, essential for access to reading.',
      'اعتُمدت هذه المعاهدة في 27 يونيو 2013 ضمن المنظمة العالمية للملكية الفكرية، وتسمح بإنتاج نسخ مكيّفة (برايل وصوتية وبخط كبير) وتبادلها عبر الحدود. تقدم هادئ وأساسي للوصول إلى القراءة.',
    ),
  },
  {
    slug: 'memory-archive',
    year: 2043,
    hall: 'humanity',
    title: L('Les archives des gens ordinaires', 'The Archive of Ordinary People', 'أرشيف الناس العاديين'),
    summary: L(
      'Chaque communauté décide de ce qu’elle garde et de la façon dont elle le raconte.',
      'Each community decides what it keeps and how it tells it.',
      'كل مجتمع يقرر ما يحتفظ به وكيف يرويه.',
    ),
    text: L(
      'En 2043, des bibliothèques de quartier conservent récits oraux, chansons et photos de famille, dans leur langue d’origine, avec le consentement de leurs auteurs. La mémoire collective n’appartient plus aux seuls grands noms.',
      'By 2043, neighbourhood libraries keep oral stories, songs and family photographs in their original language, with their authors’ consent. Collective memory no longer belongs only to the famous.',
      'في 2043 تحفظ مكتبات الأحياء الحكايات الشفوية والأغاني وصور العائلات بلغتها الأصلية وبموافقة أصحابها. لم تعد الذاكرة الجماعية حكراً على المشاهير.',
    ),
  },

  // ───────── 07 · Matière & énergie
  {
    slug: 'blue-led',
    year: 2014,
    hall: 'matter-energy',
    title: L('La LED bleue', 'The Blue LED', 'الصمام الأزرق'),
    summary: L(
      'Une lumière bleue ouvre la voie à l’éclairage blanc économe.',
      'A blue light opens the way to efficient white lighting.',
      'ضوء أزرق يفتح الطريق إلى إضاءة بيضاء موفّرة.',
    ),
    text: L(
      'Le prix Nobel de physique 2014 récompense Isamu Akasaki, Hiroshi Amano et Shuji Nakamura pour la LED bleue. Elle a permis des lampes blanches bien plus sobres, y compris pour les foyers sans réseau électrique.',
      'The 2014 Nobel Prize in Physics honoured Isamu Akasaki, Hiroshi Amano and Shuji Nakamura for the blue LED. It enabled far more efficient white lamps, including for homes off the grid.',
      'منحت جائزة نوبل في الفيزياء 2014 لإيسامو أكاساكي وهيروشي أمانو وشوجي ناكامورا على الصمام الأزرق. وقد أتاح مصابيح بيضاء أوفر بكثير، حتى للبيوت غير المتصلة بالشبكة.',
    ),
  },
  {
    slug: 'lithium-ion',
    year: 2019,
    hall: 'matter-energy',
    title: L('La batterie lithium-ion', 'The Lithium-Ion Battery', 'بطارية الليثيوم أيون'),
    summary: L(
      'Trois chercheurs sont récompensés pour la batterie de nos téléphones et voitures.',
      'Three researchers are honoured for the battery in our phones and cars.',
      'ثلاثة باحثين يُكرَّمون على بطارية هواتفنا وسياراتنا.',
    ),
    text: L(
      'Le Nobel de chimie 2019, annoncé le 9 octobre, honore John Goodenough, Stanley Whittingham et Akira Yoshino. Leurs travaux rendent possibles les appareils portables et le stockage des énergies renouvelables.',
      'The 2019 Nobel Prize in Chemistry, announced on 9 October, honoured John Goodenough, Stanley Whittingham and Akira Yoshino. Their work made portable devices and renewable-energy storage possible.',
      'كرّمت جائزة نوبل في الكيمياء 2019، المعلنة في 9 أكتوبر، جون غودإناف وستانلي ويتنغهام وأكيرا يوشينو. وبفضل عملهم أصبحت الأجهزة المحمولة وتخزين الطاقة المتجددة ممكنين.',
    ),
  },
  {
    slug: 'iron-air-grid',
    year: 2033,
    hall: 'matter-energy',
    title: L('Les batteries fer-air', 'Iron-Air Batteries', 'بطاريات الحديد والهواء'),
    summary: L(
      'Du fer, de l’eau et de l’air stockent le courant des jours sans vent.',
      'Iron, water and air store power for windless days.',
      'حديد وماء وهواء تخزّن كهرباء الأيام بلا رياح.',
    ),
    text: L(
      'En 2033, de grands entrepôts de granulés de fer rouillent pour restituer l’électricité, puis « dérouillent » quand le soleil et le vent abondent. Une réponse sans métaux rares aux creux de production.',
      'By 2033, large warehouses of iron pellets rust to give back electricity, then “un-rust” when sun and wind are plentiful. A rare-metal-free answer to production gaps.',
      'في 2033 تصدأ مستودعات ضخمة من حبيبات الحديد لتعيد الكهرباء، ثم «تزيل الصدأ» حين تتوافر الشمس والرياح. حل لفجوات الإنتاج دون معادن نادرة.',
    ),
  },

  // ───────── 08 · Cabinet de curiosités
  {
    slug: 'yinmn-blue',
    year: 2009,
    hall: 'curiosities',
    title: L('Le bleu YInMn, né d’une erreur', 'YInMn Blue, Born of an Accident', 'الأزرق YInMn وليد الصدفة'),
    summary: L(
      'Un four, des oxydes… et un bleu que personne n’attendait.',
      'A furnace, some oxides… and a blue nobody expected.',
      'فرن وأكاسيد… وأزرق لم يتوقعه أحد.',
    ),
    text: L(
      'En 2009, à l’université d’État de l’Oregon, Mas Subramanian chauffe des oxydes d’yttrium, d’indium et de manganèse en cherchant de tout autre matériaux. Il en sort un bleu éclatant et très stable, aujourd’hui commercialisé.',
      'In 2009 at Oregon State University, Mas Subramanian heated yttrium, indium and manganese oxides while hunting for entirely different materials. Out came a brilliant, very stable blue, now sold commercially.',
      'في 2009، بجامعة ولاية أوريغون، سخّن ماس سوبرامانيان أكاسيد الإتريوم والإنديوم والمنغنيز بحثاً عن مواد مختلفة تماماً. فخرج أزرق ساطع شديد الثبات، يُباع اليوم تجارياً.',
    ),
  },
  {
    slug: 'foldscope',
    year: 2014,
    hall: 'curiosities',
    title: L('Le Foldscope, un microscope en papier', 'The Foldscope, a Paper Microscope', 'فولدسكوب، مجهر من الورق'),
    summary: L(
      'Un microscope à quelques centimes, plié comme un origami.',
      'A microscope that costs pennies, folded like origami.',
      'مجهر بتكلفة زهيدة يُطوى كالأوريغامي.',
    ),
    text: L(
      'Conçu par Manu Prakash et Jim Cybulski à Stanford et présenté en 2014, le Foldscope grossit plusieurs centaines de fois pour un coût en pièces de moins d’un dollar. Des élèves du monde entier s’en servent pour observer l’invisible.',
      'Designed by Manu Prakash and Jim Cybulski at Stanford and presented in 2014, the Foldscope magnifies several hundred times for under a dollar in parts. Students worldwide use it to see the invisible.',
      'صمّمه مانو براكاش وجيم سيبولسكي في ستانفورد وقُدّم سنة 2014، ويكبّر مئات المرات بتكلفة قطع تقلّ عن دولار. يستعمله تلاميذ العالم لرؤية ما لا يُرى.',
    ),
  },
  {
    slug: 'museum-of-almosts',
    year: 2046,
    hall: 'curiosities',
    title: L('Le musée des « presque »', 'The Museum of Almosts', 'متحف «الكاد»'),
    summary: L(
      'Les inventions qui ont presque marché racontent aussi le progrès.',
      'Inventions that almost worked tell the story of progress too.',
      'الاختراعات التي كادت تنجح تروي أيضاً قصة التقدم.',
    ),
    text: L(
      'En 2046, une salle expose les prototypes ratés : ce qui a été tenté, pourquoi cela a échoué et ce qui est devenu possible grâce à eux. L’échec y est traité comme une étape et non comme une honte.',
      'By 2046, one room exhibits failed prototypes: what was tried, why it failed and what became possible because of it. Failure is treated as a step, not a shame.',
      'في 2046 تعرض قاعة نماذج فاشلة: ما جُرّب ولماذا أخفق وما صار ممكناً بفضله. يُعامل الفشل كخطوة لا كعار.',
    ),
  },
]