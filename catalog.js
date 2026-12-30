// كتالوج متجر عبد الرحمن الحلّاب — أسعار بالجنيه المصري (ج.م)
// يستخدم جميع الصور المحلية الأصلية مع أوزان وأحجام متعددة لكل نوع

window.HALLAB_CONFIG = {
  currency: 'ج.م',
  freeShippingThreshold: 2000,
  codFee: 20,
  instapayHandle: 'hallab.eg@instapay',
  walletNumber: '01098421881',
  hotline: '18810',
  promoCodes: {
    HALLAB10: { type: 'percent', value: 10, minOrder: 0, label: 'خصم ١٠٪ على إجمالي السلة' },
    WELCOME150: { type: 'fixed', value: 150, minOrder: 1500, label: 'خصم ١٥٠ ج.م للطلبات فوق ١٬٥٠٠ ج.م' },
    EID200: { type: 'fixed', value: 200, minOrder: 2500, label: 'خصم ٢٠٠ ج.م لطلبات الضيافة فوق ٢٬٥٠٠ ج.م' }
  }
};

window.HALLAB_CATEGORIES = [
  { id: 'all', label: 'الكل' },
  { id: 'baklava', label: 'بقلاوة' },
  { id: 'maamoul', label: 'معمول' },
  { id: 'sweets', label: 'بيتي فور وتمر' },
  { id: 'gifts', label: 'صواني وهدايا' }
];

window.HALLAB_GOVERNORATES = [
  { id: 'cairo', name: 'القاهرة', fee: 65, eta: 'خلال ٢٤ ساعة' },
  { id: 'giza', name: 'الجيزة', fee: 65, eta: 'خلال ٢٤ ساعة' },
  { id: 'alex', name: 'الإسكندرية', fee: 85, eta: 'خلال ٤٨ ساعة' },
  { id: 'qalyubia', name: 'القليوبية', fee: 75, eta: 'خلال ٤٨ ساعة' },
  { id: 'dakahlia', name: 'الدقهلية', fee: 90, eta: '٢ – ٣ أيام عمل' },
  { id: 'sharqia', name: 'الشرقية', fee: 90, eta: '٢ – ٣ أيام عمل' },
  { id: 'gharbia', name: 'الغربية', fee: 90, eta: '٢ – ٣ أيام عمل' },
  { id: 'monufia', name: 'المنوفية', fee: 90, eta: '٢ – ٣ أيام عمل' },
  { id: 'portsaid', name: 'بورسعيد', fee: 95, eta: '٢ – ٣ أيام عمل' },
  { id: 'ismailia', name: 'الإسماعيلية', fee: 95, eta: '٢ – ٣ أيام عمل' },
  { id: 'suez', name: 'السويس', fee: 95, eta: '٢ – ٣ أيام عمل' },
  { id: 'redsea', name: 'البحر الأحمر', fee: 120, eta: '٣ – ٤ أيام عمل' },
  { id: 'luxor', name: 'الأقصر', fee: 120, eta: '٣ – ٤ أيام عمل' },
  { id: 'aswan', name: 'أسوان', fee: 120, eta: '٣ – ٤ أيام عمل' }
];

window.HALLAB_PAYMENT_METHODS = [
  {
    id: 'instapay',
    name: 'إنستا باي (InstaPay)',
    short: 'إنستا باي',
    subtitle: 'تحويل فوري بدون رسوم إضافية بالجنيه المصري',
    extraFee: 0
  },
  {
    id: 'wallet',
    name: 'محفظة إلكترونية (فودافون / أورنج / اتصالات كاش)',
    short: 'محفظة إلكترونية',
    subtitle: 'ادفع فوراً من رقم محفظتك على هاتفك',
    extraFee: 0
  },
  {
    id: 'card',
    name: 'بطاقة بنكية (فيزا / ماستركارد / ميزة)',
    short: 'بطاقة بنكية · ميزة',
    subtitle: 'دفع إلكتروني مشفّر بالعملة المحلية ج.م',
    extraFee: 0
  },
  {
    id: 'fawry',
    name: 'فوري باي (Fawry Pay)',
    short: 'فوري باي',
    subtitle: 'استلم كود دفع وادفع في أقرب منفذ فوري خلال ٤٨ ساعة',
    extraFee: 0
  },
  {
    id: 'cod',
    name: 'الدفع عند الاستلام (كاش)',
    short: 'عند الاستلام',
    subtitle: 'ادفع نقداً لمندوب التوصيل (+ ٢٠ ج.م رسوم تحصيل)',
    extraFee: 20
  }
];

window.HALLAB_PRODUCTS = [
  // ——— البقلاوة (متعددة الأنواع والأوزان) ———
  {
    id: 'baklava-tin-44',
    category: 'baklava',
    name: 'بقلاوة مشكّلة — العلبة المعدنية الخضراء',
    shortDesc: '٤٤ قطعة مختارة من أفخر أصناف البقلاوة المحشوة بالفستق والكاجو والجوز.',
    image: 'hb8.webp',
    imgMode: 'contain-box',
    popular: 100,
    newest: 90,
    tag: 'الأكثر مبيعاً',
    origin: 'طرابلس · وصفة ١٨٨١',
    ingredients: 'رقائق عجين فيلو، سمن بلدي صافي، فستق حلبي، كاجو محمّص، جوز، قطر خفيف بماء الزهر.',
    variants: [
      { id: '44pc', label: '٤٤ قطعة (٨٠٠ جم)', price: 1850 },
      { id: '64pc', label: '٦٤ قطعة (١.٢ كجم)', price: 2550 }
    ]
  },
  {
    id: 'baklava-luxury-box',
    category: 'baklava',
    name: 'بقلاوة ملكية مشكّلة — صندوق الهدايا',
    shortDesc: 'تشكيلة فاخرة داخل صندوق الحلّاب الأخضر المذهّب، مثالية للضيافة والمناسبات.',
    image: 'hb9.webp',
    imgMode: 'contain-box',
    popular: 96,
    newest: 95,
    tag: 'تغليف ملكي',
    origin: 'طرابلس · إصدار الهدايا',
    ingredients: 'بقلاوة فستق، عش البلبل، أصابع كاجو، بسمة بالفستق، سمن طبيعي وقطر خفيف.',
    variants: [
      { id: '750g', label: '٧٥٠ جم', price: 1790 },
      { id: '1200g', label: '١.٢ كجم', price: 2680 }
    ]
  },
  {
    id: 'kul-w-shkor-pistachio',
    category: 'baklava',
    name: 'كل وشكر بالفستق الحلبي',
    shortDesc: 'مربّعات رقائق ذهبية مغلّفة بإحكام ومليئة بحبّات الفستق الأخضر الفاخر.',
    image: 'hb11.webp',
    imgMode: 'contain-box',
    popular: 94,
    newest: 82,
    tag: 'مغلف بالقطعة',
    origin: 'طرابلس · فستق عنتابي',
    ingredients: 'عجين رقائق، فستق حلبي محمّص، سمن بلدي، سكر، ماء زهر طبيعي.',
    variants: [
      { id: '450g', label: '٤٥٠ جم', price: 1390 },
      { id: '700g', label: '٧٠٠ جم', price: 2090 },
      { id: '1000g', label: '١ كجم', price: 2890 }
    ]
  },
  {
    id: 'baklava-pistachio',
    category: 'baklava',
    name: 'بقلاوة بالفستق الحلبي الفاخر',
    shortDesc: 'طبقات هشّة رقيقة محشوة بسخاء بأجود الفستق الحلبي ومخبوزة على نار هادئة.',
    image: 'hb13.webp',
    imgMode: 'contain-box',
    popular: 98,
    newest: 86,
    tag: 'اختيار الدار',
    origin: 'طرابلس · وصفة البيت',
    ingredients: 'رقائق بقلاوة يدوية، فستق حلبي درجة أولى، سمن نقي، قطر خفيف.',
    variants: [
      { id: '450g', label: '٤٥٠ جم', price: 1320 },
      { id: '700g', label: '٧٠٠ جم', price: 1980 },
      { id: '1000g', label: '١ كجم', price: 2740 }
    ]
  },
  {
    id: 'faisaliyeh-pistachio',
    category: 'baklava',
    name: 'فيصلية بالفستق الحلبي',
    shortDesc: 'مثلّثات مقرمشة من خيوط الكنافة الذهبية مملوءة بحبّات الفستق الأخضر الكاملة.',
    image: 'hb17.webp',
    imgMode: 'contain-piece',
    popular: 91,
    newest: 88,
    origin: 'طرابلس · خيوط كنافة',
    ingredients: 'خيوط كنافة طازجة، فستق حلبي كامل، سمن بلدي، قطر طبيعي.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1650 },
      { id: '900g', label: '٩٠٠ جم', price: 2850 }
    ]
  },
  {
    id: 'faisaliyeh-walnut',
    category: 'baklava',
    name: 'فيصلية بالجوز البلدي',
    shortDesc: 'قرمشة ذهبية من الخارج وطبقة غنية من الجوز المجروش بالداخل.',
    image: 'hb18.webp',
    imgMode: 'contain-piece',
    popular: 79,
    newest: 78,
    origin: 'طرابلس · كنافة وجوز',
    ingredients: 'خيوط كنافة محمّصة، جوز بلدي، سمن صافي، رشة قرفة ناعمة، قطر.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1090 },
      { id: '900g', label: '٩٠٠ جم', price: 1850 }
    ]
  },
  {
    id: 'esh-el-bulbul-cashew',
    category: 'baklava',
    name: 'عشّ البلبل بالكاجو',
    shortDesc: 'خيوط ذهبية ملفوفة بعناية حول حبّات الكاجو المحمّص بطعم خفيف ومتوازن.',
    image: 'hb19.webp',
    imgMode: 'contain-piece',
    popular: 87,
    newest: 80,
    origin: 'طرابلس · كاجو كامل',
    ingredients: 'شعيرات كنافة، كاجو هندي محمّص، سمن بلدي، شربات خفيف.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1050 },
      { id: '900g', label: '٩٠٠ جم', price: 1790 }
    ]
  },
  {
    id: 'cashew-fingers',
    category: 'baklava',
    name: 'أصابع بالكاجو المقرمش',
    shortDesc: 'رقائق بقلاوة ملفوفة يدوياً حول حشوة كاجو ناعمة وهشّة تذوب في الفم.',
    image: 'hb20.webp',
    imgMode: 'contain-piece',
    popular: 84,
    newest: 74,
    origin: 'طرابلس · لف يدوي',
    ingredients: 'رقائق عجين، كاجو مطحون خشن، سمن طبيعي، قطر خفيف.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1020 },
      { id: '900g', label: '٩٠٠ جم', price: 1760 }
    ]
  },
  {
    id: 'baklava-walnut-box',
    category: 'baklava',
    name: 'بقلاوة بالجوز الكلاسيكية',
    shortDesc: 'طبقات هشّة ذهبية تكشف حشوة الجوز المحمّص على أطراف كل قطعة.',
    image: 'hb24.webp',
    imgMode: 'contain-piece',
    popular: 80,
    newest: 72,
    origin: 'طرابلس · وصفة تقليدية',
    ingredients: 'رقائق فيلو، جوز بلدي، سمن بلدي، سكر، ماء ورد.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1040 },
      { id: '900g', label: '٩٠٠ جم', price: 1780 }
    ]
  },
  {
    id: 'baklava-cashew-diamond',
    category: 'baklava',
    name: 'بقلاوة معيّنات بالكاجو والمكسرات',
    shortDesc: 'قطع صغيرة مقطّعة على شكل معيّنات مكدّسة بطبقات رقائق وحشوة مكسرات فاخرة.',
    image: 'hb22.webp',
    imgMode: 'contain-piece',
    popular: 75,
    newest: 91,
    origin: 'طرابلس · تشكيلة النخبة',
    ingredients: 'رقائق فيلو، كاجو، لوز، سمن طبيعي، شربات بماء الزهر.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1120 },
      { id: '1000g', label: '١ كجم', price: 2050 }
    ]
  },
  {
    id: 'baklava-almond-bite',
    category: 'baklava',
    name: 'بقلاوة باللوز المحمّص — لقمات ذهبية',
    shortDesc: 'لقمات بقلاوة خفيفة محشوة باللوز المقشّر المحمّص، مثالية مع القهوة العربية.',
    image: 'hb23.webp',
    imgMode: 'contain-piece',
    popular: 73,
    newest: 93,
    origin: 'طرابلس · لوز محمّص',
    ingredients: 'رقائق عجين، لوز محمّص، سمن بلدي، قطر خفيف.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1080 },
      { id: '1000g', label: '١ كجم', price: 1960 }
    ]
  },

  // ——— المعمول (متعددة الأنواع والأوزان) ———
  {
    id: 'maamoul-mixed-tin',
    category: 'maamoul',
    name: 'معمول صغير مشكّل — العلبة المعدنية',
    shortDesc: 'ثلاث حشوات أصيلة في علبة واحدة: فستق حلبي، جوز بلدي، وتمر فاخر.',
    image: 'hm7.webp',
    imgMode: 'contain-box',
    popular: 95,
    newest: 84,
    tag: 'مفضّل العائلة',
    origin: 'طرابلس · سميد وسمن بلدي',
    ingredients: 'سميد ناعم، دقيق، سمن بلدي، ماء ورد وماء زهر، فستق، جوز، تمر عجوة.',
    variants: [
      { id: '680g', label: '٦٨٠ جم (علبة معدنية)', price: 1380 },
      { id: '1200g', label: '١.٢ كجم (عائلية)', price: 2290 }
    ]
  },
  {
    id: 'maamoul-pistachio-tin',
    category: 'maamoul',
    name: 'معمول بالفستق الحلبي — مغلّف بالقطعة',
    shortDesc: 'معمول طريّ منقوش يدوياً، مرشوش بالسكّر الناعم ومملوء بالفستق الأخضر.',
    image: 'hm8.webp',
    imgMode: 'contain-box',
    popular: 93,
    newest: 85,
    origin: 'طرابلس · وصفة تقليدية',
    ingredients: 'سميد فاخر، سمن حيواني، فستق حلبي، سكر بودرة، ماء زهر.',
    variants: [
      { id: '670g', label: '٦٧٠ جم', price: 1520 },
      { id: '1000g', label: '١ كجم', price: 2180 }
    ]
  },
  {
    id: 'maamoul-date-tin',
    category: 'maamoul',
    name: 'معمول بالتمر الفاخر — مغلّف بالقطعة',
    shortDesc: 'أقراص معمول ذهبية هشة محشوة بمعجون التمر الطري المتبّل بالمحلب.',
    image: 'hm10.webp',
    imgMode: 'contain-box',
    popular: 89,
    newest: 76,
    origin: 'طرابلس · عجوة طبيعية',
    ingredients: 'سميد، دقيق، سمن بلدي، معجون تمر طبيعي، محلب، ماء ورد.',
    variants: [
      { id: '670g', label: '٦٧٠ جم', price: 980 },
      { id: '1000g', label: '١ كجم', price: 1420 }
    ]
  },
  {
    id: 'maamoul-pistachio-fresh',
    category: 'maamoul',
    name: 'معمول فستق طرابلسي طازج',
    shortDesc: 'حبات معمول ميني مزدحمة بحشوة الفستق الحلبي الغني بنكهة ماء الزهر.',
    image: 'hm22.webp',
    imgMode: 'contain-piece',
    popular: 88,
    newest: 92,
    tag: 'وصفة ١٨٨١',
    origin: 'طرابلس · مخبوز يومياً',
    ingredients: 'سميد ذهبي، فستق حلبي، سمن بلدي صافي، قطر خفيف.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1240 },
      { id: '900g', label: '٩٠٠ جم', price: 2120 }
    ]
  },
  {
    id: 'maamoul-walnut-sugar',
    category: 'maamoul',
    name: 'معمول جوز بالسكّر الناعم',
    shortDesc: 'نقشة هرمية كلاسيكية مغطاة بغبار السكر الناعم مع قلب جوز محمّص.',
    image: 'hm23.webp',
    imgMode: 'contain-piece',
    popular: 85,
    newest: 89,
    origin: 'طرابلس · جوز بلدي',
    ingredients: 'سميد، جوز مجروش، سمن طبيعي، سكر ناعم، ماء ورد.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 890 },
      { id: '900g', label: '٩٠٠ جم', price: 1490 }
    ]
  },
  {
    id: 'maamoul-date-golden',
    category: 'maamoul',
    name: 'معمول تمر ذهبي بدون سكّر مضاف على الوجه',
    shortDesc: 'قشرة ذهبية متماسكة مخبوزة بإتقان مع طبقة سخية من التمر الفاخر.',
    image: 'hm24.webp',
    imgMode: 'contain-piece',
    popular: 83,
    newest: 94,
    origin: 'طرابلس · مثالي مع القهوة',
    ingredients: 'سميد ناعم، تمر عجوة طبيعي، سمن بلدي، بهارات معمول.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 760 },
      { id: '900g', label: '٩٠٠ جم', price: 1290 }
    ]
  },
  {
    id: 'maamoul-pistachio-large',
    category: 'maamoul',
    name: 'معمول مدور بالفستق — حجم كبير',
    shortDesc: 'قرص كبير غني بقوامه الهش وحشوة الفستق الأخضر المحمّص.',
    image: 'hm15.webp',
    imgMode: 'contain-piece',
    popular: 76,
    newest: 79,
    origin: 'طرابلس · حجم كلاسيكي',
    ingredients: 'سميد، فستق، سمن حيواني، ماء زهر، سكر.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1180 },
      { id: '900g', label: '٩٠٠ جم', price: 1990 }
    ]
  },
  {
    id: 'maamoul-walnut-large',
    category: 'maamoul',
    name: 'معمول مدور بالجوز — حجم كبير',
    shortDesc: 'حبة معمولة بنقشة ناعمة تفيض بنكهة الجوز البلدي وماء الورد.',
    image: 'hm16.webp',
    imgMode: 'contain-piece',
    popular: 74,
    newest: 75,
    origin: 'طرابلس · حجم كلاسيكي',
    ingredients: 'سميد، جوز، سمن بلدي، ماء ورد.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 820 },
      { id: '900g', label: '٩٠٠ جم', price: 1380 }
    ]
  },

  // ——— البيتي فور وتمر الضيافة ———
  {
    id: 'date-truffle-box',
    category: 'sweets',
    name: 'تمر ترافل فاخر بالمكسرات',
    shortDesc: 'كرات التمر المغلّفة بالفستق وجوز الهند واللوز والمشمش المجفف في علبة معدنية.',
    image: 'hg17.webp',
    imgMode: 'contain-box',
    popular: 92,
    newest: 96,
    tag: 'إصدار خاص',
    origin: 'طرابلس · ضيافة صحية',
    ingredients: 'تمر فاخر، فستق حلبي، جوز هند، لوز، مشمش مجفف، بندق.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 1490 },
      { id: '775g', label: '٧٧٥ جم (علبة معدنية)', price: 2150 }
    ]
  },
  {
    id: 'petit-four-assorted',
    category: 'sweets',
    name: 'بيتي فور مشكّل بالشوكولاتة والمكسرات',
    shortDesc: 'تشكيلة غنية من البسكويت الفرنسي الفاخر المغموس بالشوكولاتة والفستق والسمسم.',
    image: 'hg18.webp',
    imgMode: 'contain-box',
    popular: 90,
    newest: 87,
    tag: 'تشكيلة العيد',
    origin: 'طرابلس · زبدة طبيعية',
    ingredients: 'دقيق، زبدة طبيعية، شوكولاتة داكنة وبيضاء، فستق، بندق، مربّى.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 960 },
      { id: '800g', label: '٨٠٠ جم (علبة معدنية)', price: 1390 }
    ]
  },
  {
    id: 'petit-four-classic',
    category: 'sweets',
    name: 'بيتي فور كلاسيكي — مغلّف بالقطعة',
    shortDesc: 'بيتي فور مقرمش بالزبدة الصافية مغلف فردياً للحفاظ على الطزاجة والقرمشة.',
    image: 'hg19.webp',
    imgMode: 'contain-box',
    popular: 86,
    newest: 83,
    origin: 'طرابلس · طازج دوماً',
    ingredients: 'زبدة طبيعية، دقيق، بيض طازج، كاكاو فاخر، فانيليا طبيعية.',
    variants: [
      { id: '500g', label: '٥٠٠ جم', price: 890 },
      { id: '800g', label: '٨٠٠ جم (علبة معدنية)', price: 1290 }
    ]
  },

  // ——— الصواني والهدايا الملكية ———
  {
    id: 'tripoli-brass-tray',
    category: 'gifts',
    name: 'صينية بقلاوة طرابلس الملكية (حجم الولائم)',
    shortDesc: 'صينية بقلاوة كاملة مقطعة بعناية ومخبوزة بالسمن البلدي، تكفي ١٢ – ١٦ ضيفاً.',
    image: 'hallabbg3.webp',
    imgMode: 'cover',
    popular: 99,
    newest: 98,
    tag: 'توقيع الحلاب',
    origin: 'طرابلس · تجهيز خاص',
    ingredients: 'رقائق بقلاوة يدوية، فستق حلبي، سمن بلدي صافي، شربات خفيف.',
    variants: [
      { id: '1500g', label: '١.٥ كجم (صينية وسط)', price: 2450 },
      { id: '2500g', label: '٢.٥ كجم (صينية كبيرة)', price: 3650 }
    ]
  },
  {
    id: 'wooden-hospitality-platter',
    category: 'gifts',
    name: 'طبق ضيافة مشكّل — بقلاوة وبسمة وعش البلبل',
    shortDesc: 'تنسيق أنيق يجمع أشهى أصناف البقلاوة والكنافة الملفوفة على مائدة واحدة.',
    image: 'ha9.webp',
    imgMode: 'cover',
    popular: 91,
    newest: 97,
    tag: 'جاهز للتقديم',
    origin: 'طرابلس · للسهرات والجمعات',
    ingredients: 'عش البلبل، أصابع كاجو، بسمة بالفستق، بقلاوة جوز، مبرومة.',
    variants: [
      { id: '1000g', label: '١ كجم', price: 1980 },
      { id: '1800g', label: '١.٨ كجم', price: 3250 }
    ]
  },
  {
    id: 'eid-maamoul-basket',
    category: 'gifts',
    name: 'سلة العيد — معمول فستق وجوز وتمر',
    shortDesc: 'باقة ضيافة موسمية دافئة تضم أشهر أصناف المعمول الطازج للّمة العائلية.',
    image: 'hallab3.webp',
    imgMode: 'cover',
    popular: 88,
    newest: 91,
    origin: 'طرابلس · مناسبات وأعياد',
    ingredients: 'معمول فستق، معمول جوز بالسكر، معمول تمر عجوة، سمن طبيعي.',
    variants: [
      { id: '1200g', label: '١.٢ كجم', price: 1890 },
      { id: '2000g', label: '٢ كجم', price: 2890 }
    ]
  },
  {
    id: 'royal-soiree-board',
    category: 'gifts',
    name: 'مجموعة السهرة الفاخرة — مختارات البيت',
    shortDesc: 'أربع تشكيلات فاخرة من البقلاوة والمبرومة والأصابع مع بطاقة إهداء مذهّبة.',
    image: 'hallab4.webp',
    imgMode: 'cover',
    popular: 93,
    newest: 99,
    tag: 'هدية فاخرة',
    origin: 'طرابلس · تغليف خاص',
    ingredients: 'مبرومة فستق، بقلاوة جوز، أصابع كاجو، لقمة القاضي بالعسل.',
    variants: [
      { id: '1200g', label: '١.٢ كجم', price: 2250 },
      { id: '2000g', label: '٢ كجم', price: 3490 }
    ]
  }
];

window.HALLAB_TRAY_PIECES = [
  { id: 'faisaliyeh-pistachio', img: 'hb17', name: 'فيصليّة بالفستق', weight: '٥٠٠ جم', price: 1650, detail: 'مثلّث مقرمش من خيوط الكنافة الذهبية، مليان بحبّات الفستق الأخضر.', cx: 50, cy: 64, mag: 220 },
  { id: 'maamoul-pistachio-large', img: 'hm15', name: 'معمول بالفستق', weight: '٥٠٠ جم', price: 1180, detail: 'معمول طرابلسي بنقشة ناعمة وحشوة فستق أخضر غنيّة.', cx: 48, cy: 65, mag: 189 },
  { id: 'esh-el-bulbul-cashew', img: 'hb19', name: 'عشّ البلبل', weight: '٥٠٠ جم', price: 1050, detail: 'خيوط ذهبيّة ملتفّة حول حبّات الكاجو المحمّص.', cx: 50, cy: 66, mag: 313 },
  { id: 'maamoul-walnut-large', img: 'hm16', name: 'معمول بالجوز', weight: '٥٠٠ جم', price: 820, detail: 'جوز مجروش تحت قشرة المعمول مع رشّة سكّر ناعم.', cx: 49, cy: 65, mag: 188 },
  { id: 'faisaliyeh-walnut', img: 'hb18', name: 'فيصليّة بالجوز', weight: '٥٠٠ جم', price: 1090, detail: 'قرمشة من برّا، وطبقة سميكة من الجوز البلدي في الوسط.', cx: 51, cy: 66, mag: 238 },
  { id: 'maamoul-date-golden', img: 'hm17', name: 'معمول بالتمر', weight: '٥٠٠ جم', price: 760, detail: 'نقشة يدوية على العجين، وقلب من التمر الطري بين الطبقتين.', cx: 49, cy: 67, mag: 181 },
  { id: 'baklava-walnut-box', img: 'hb24', name: 'بقلاوة بالجوز', weight: '٥٠٠ جم', price: 1040, detail: 'طبقات هشّة تترك الجوز المحمّص ظاهراً على طرف كل قطعة.', cx: 48, cy: 67, mag: 319 },
  { id: 'cashew-fingers', img: 'hb20', name: 'أصابع بالكاجو', weight: '٥٠٠ جم', price: 1020, detail: 'رقائق ملفوفة حول حشوة كاجو ناعمة وهشّة.', cx: 49, cy: 72, mag: 195 }
];

window.HALLAB_ALBUM_PAGES = [
  {
    title: 'بقلاوة طرابلس',
    photo: 'ha9',
    desc: 'من صينيّة البقلاوة، يجتمع الفستق الحلبي مع طبقات العجين الرقيقة والسمن البلدي.',
    cat: 'baklava',
    items: [
      { name: 'بقلاوة مشكّلة (٤٤ قطعة)', price: 1850 },
      { name: 'كل وشكر بالفستق (٧٠٠ جم)', price: 2090 },
      { name: 'فيصليّة بالفستق (٥٠٠ جم)', price: 1650 }
    ]
  },
  {
    title: 'معمول البيت',
    photo: 'hallabbg2',
    desc: 'على قشرة كلّ حبّة نقشة يدوية، وفي الداخل تمر أو فستق أو جوز بلدي.',
    cat: 'maamoul',
    items: [
      { name: 'معمول مشكّل (علبة معدنية)', price: 1380 },
      { name: 'معمول بالفستق (٦٧٠ جم)', price: 1520 },
      { name: 'معمول بالتمر الفاخر (٦٧٠ جم)', price: 980 }
    ]
  },
  {
    title: 'بيتي فور وتمر',
    photo: 'hallab4',
    desc: 'من التمر الترافل إلى البيتي فور بالشوكولاتة، خيارات للمائدة ولمن تحبّ.',
    cat: 'sweets',
    items: [
      { name: 'تمر ترافل فاخر (٧٧٥ جم)', price: 2150 },
      { name: 'بيتي فور مشكّل (٨٠٠ جم)', price: 1390 },
      { name: 'بيتي فور كلاسيكي (٨٠٠ جم)', price: 1290 }
    ]
  },
  {
    title: 'سفرة العيد',
    photo: 'hallab3',
    desc: 'صوانٍ ملكية وسلال معمول مشكّلة لقهوة هادئة مع العائلة والأحباب.',
    cat: 'gifts',
    items: [
      { name: 'صينية بقلاوة طرابلس (١.٥ كجم)', price: 2450 },
      { name: 'سلة العيد (١.٢ كجم)', price: 1890 },
      { name: 'مجموعة السهرة الفاخرة', price: 2250 }
    ]
  }
];
