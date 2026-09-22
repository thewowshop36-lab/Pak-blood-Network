import React, { useState, useEffect, useMemo } from 'react';

export interface Campaign {
  id: number;
  category: 'thalassemia' | 'emergency' | 'health' | 'maternity' | 'cancer' | 'youth' | 'plasma' | 'disaster' | 'rare';
  tagUrdu: string;
  tagEn: string;
  titleUrdu: string;
  titleEn: string;
  shortDescUrdu: string;
  fullDescUrdu: string;
  highlightsUrdu: string[];
  image: string;
  badgeBg: string;
  badgeText: string;
  icon: string;
}

export const CAMPAIGNS_DATA: Campaign[] = [
  {
    id: 1,
    category: 'thalassemia',
    tagUrdu: "زندگی کا تحفہ",
    tagEn: "Gift of Life",
    titleUrdu: "تھیلیسیمیا کے معصوم بچوں کی جان بچائیں",
    titleEn: "Save Innocent Thalassemia Children",
    shortDescUrdu: "پاکستان میں ہر سال ۵ ہزار سے زائد بچے تھیلیسیمیا کے ساتھ پیدا ہوتے ہیں جنہیں ہر ۱۵ دن بعد خون کی اشد ضرورت ہوتی ہے۔",
    fullDescUrdu: "تھیلیسیمیا میجر کے شکار بچوں کا جسم قدرتی طور پر خون نہیں بنا سکتا۔ ان پھول جیسے معصوم بچوں کو زندہ رہنے کے لیے باقاعدگی سے تازہ اور محفوظ خون کی منتقلی درکار ہوتی ہے۔ آپ کا ایک عطیہ ان کے ننھے لبوں پر مسکراہٹ اور ان کے والدین کو جینے کی امید عطا کرتا ہے۔",
    highlightsUrdu: [
      "پاکستان میں ۱ لاکھ سے زائد رجسٹرڈ تھیلیسیمیا مریض بچے",
      "ہر بچے کو ماہانہ ۲ بوتلیں تازہ خون درکار",
      "آپ کا عطیہ ۱۰۰٪ مفت ان معصوم مریضوں تک پہنچتا ہے"
    ],
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-rose-600",
    badgeText: "text-white",
    icon: "🩸"
  },
  {
    id: 2,
    category: 'health',
    tagUrdu: "صدقہ جاریہ",
    tagEn: "Sadqah Jariyah",
    titleUrdu: "ایک بوتل خون، تین زندگیوں کی حفاظت",
    titleEn: "One Blood Bag Saves 3 Human Lives",
    shortDescUrdu: "جدید ٹیکنالوجی کے ذریعے ایک بوتل خون سے ریڈ سیلز، پلازما اور پلیٹلیٹس الگ کر کے ۳ مختلف مریضوں کی جان بچائی جاتی ہے۔",
    fullDescUrdu: "قرآن پاک میں ارشاد باری تعالیٰ ہے: 'اور جس نے کسی ایک انسان کی جان بچائی گویا اس نے تمام انسانیت کو زندگی بخشی'۔ خون کا عطیہ ایسا صدقہ جاریہ ہے جو آپ کے نہ ہونے کے بعد بھی آپ کے نامہ اعمال میں نیکیوں کا اضافہ کرتا رہتا ہے۔",
    highlightsUrdu: [
      "۱ یونٹ خون سے ۳ مریضوں (ایکسیڈنٹ، کینسر، زچہ و بچہ) کا علاج",
      "اللہ تعالیٰ کی رضا اور بہترین ثوابِ جاریہ",
      "محض ۱۵ منٹ میں عظیم نیکی مکمل"
    ],
    image: "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-emerald-600",
    badgeText: "text-white",
    icon: "🤲"
  },
  {
    id: 3,
    category: 'health',
    tagUrdu: "طبی فوائد",
    tagEn: "Health Benefits",
    titleUrdu: "خون کا عطیہ آپ کے اپنے دل اور صحت کے لیے تحفہ",
    titleEn: "Medical & Health Benefits for Donor",
    shortDescUrdu: "طبی تحقیق کے مطابق خون دینے سے دل کے امراض کا خطرہ ۸۸٪ کم ہوتا ہے اور جسم میں نیا تروتازہ خون بنتا ہے۔",
    fullDescUrdu: "خون کا عطیہ نہ صرف لینے والے کے لیے زندگی ہے بلکہ دینے والے کی اپنی صحت کے لیے ایک قدرتی دوا ہے۔ خون دینے کے بعد ہڈیوں کا گودا متحرک ہو کر نئے سرخ خلیات تیار کرتا ہے، خون کی روانگی بہتر ہوتی ہے اور جسم میں زائد نقصان دہ آئرن کی مقدار کنٹرول رہتی ہے۔",
    highlightsUrdu: [
      "دل کے دورے (Heart Attack) کے خطرے میں ۸۸ فیصد کمی",
      "جسم میں نیا، تروتازہ اور طاقتور خون بننے کا قدرتی عمل",
      "مفت ہیپاٹائٹس، ایڈز، اور بلڈ ٹیسٹنگ اسکریننگ"
    ],
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-sky-600",
    badgeText: "text-white",
    icon: "🩺"
  },
  {
    id: 4,
    category: 'emergency',
    tagUrdu: "ہنگامی خدمت",
    tagEn: "Emergency Relief",
    titleUrdu: "روڈ حادثات اور ایمرجنسی آپریشنز میں فوری مدد",
    titleEn: "Emergency Trauma & Accident Relief",
    shortDescUrdu: "سڑک حادثات میں پہلے ۶۰ منٹ (Golden Hour) فیصلہ کن ہوتے ہیں جہاں فوری خون انسانی جان بچاتا ہے۔",
    fullDescUrdu: "ہنگامی حادثات اور بڑے آپریشنز کے دوران مریض کا بہت زیادہ خون بہہ جاتا ہے۔ ایسے وقت میں خون تلاش کرنے کے لیے وقت نہیں ہوتا۔ پاکستان بلڈ پورٹل پر آپ کی رجسٹریشن ایمرجنسی مریضوں کے لیے فرشتہ بن کر سامنے آتی ہے۔",
    highlightsUrdu: [
      "حادثات کے سنہری گھنٹے (Golden Hour) میں فوری خون کی دستیابی",
      "مریض کے لواحقین کو ہسپتالوں کے دھکوں سے نجات",
      "۱ کلک پر قریبی تصدیق شدہ ڈونرز سے فوری رابطہ"
    ],
    image: "https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-amber-600",
    badgeText: "text-white",
    icon: "🚑"
  },
  {
    id: 5,
    category: 'maternity',
    tagUrdu: "ماؤں کی حفاظت",
    tagEn: "Maternal Health",
    titleUrdu: "دورانِ زچگی ماؤں کی جان بچانے کے لیے فوری خون",
    titleEn: "Urgent Blood for Safe Childbirth & Mothers",
    shortDescUrdu: "پاکستان میں دورانِ زچگی ماؤں کی اموات کی سب سے بڑی وجہ خون کا زیادہ بہہ جانا (Postpartum Hemorrhage) ہے۔",
    fullDescUrdu: "جب ایک ماں ایک نئی زندگی کو جنم دیتی ہے تو خون کی بروقت عدم دستیابی زندگی کا چراغ گل کر سکتی ہے۔ خون کا بروقت عطیہ نہ صرف ایک ماں کی جان بچاتا ہے بلکہ ایک معصوم نوزائیدہ بچے کو یتیم ہونے سے بچا لیتا ہے۔",
    highlightsUrdu: [
      "پاکستان میں زچگی کے دوران خون کی کمی سے سالانہ ہزاروں ماؤں کی جان کو خطرہ",
      "بروقت خون کی منتقلی سے ۱۰۰٪ ماں اور بچے کی حفاظت ممکن",
      "تمام سرکاری و نجی ہسپتالوں میں گائنی وارڈز کے لیے ہنگامی فراہمی"
    ],
    image: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-pink-600",
    badgeText: "text-white",
    icon: "🤱"
  },
  {
    id: 6,
    category: 'cancer',
    tagUrdu: "کینسر کے مجاہد",
    tagEn: "Cancer Care",
    titleUrdu: "کینسر اور کیموتھراپی مریضوں کے لیے پلیٹلیٹس اور خون",
    titleEn: "Platelets & Blood Support for Cancer Patients",
    shortDescUrdu: "کیموتھراپی کے بعد مریضوں کے پلیٹلیٹس اور ہیموگلوبن خطرناک حد تک گر جاتے ہیں جنہیں فوری سپورٹ درکار ہوتی ہے۔",
    fullDescUrdu: "شوکت خانم، انڈس ہسپتال اور دیگر کینسر ہسپتالوں میں ہزاروں مریض زندگی اور موت کی جنگ لڑ رہے ہیں۔ کیموتھراپی خون کے خلیات کو ختم کر دیتی ہے، اس لیے مریضوں کو باقاعدگی سے خون اور پلیٹلیٹس کی اشد ضرورت رہتی ہے۔",
    highlightsUrdu: [
      "خون کے کینسر (لیوکیمیا) کے مریضوں کے لیے پلیٹلیٹس ناگزیر ہیں",
      "ایک عطیہ دہندہ سنگل ڈونر پلیٹلیٹس (SDP) کے ذریعے فوری سہارا بنتا ہے",
      "کینسر کے خلاف جنگ میں مریضوں کے شانہ بشانہ کھڑے ہوں"
    ],
    image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-purple-600",
    badgeText: "text-white",
    icon: "🎗️"
  },
  {
    id: 7,
    category: 'youth',
    tagUrdu: "پاکستانی نوجوان",
    tagEn: "Youth Force",
    titleUrdu: "یونیورسٹیوں اور کالجز کے طلبہ کا عظیم رضاکارانہ مشن",
    titleEn: "Youth & University Student Blood Donation Drives",
    shortDescUrdu: "پاکستان کی ۶۰ فیصد آبادی نوجوانوں پر مشتمل ہے جو ملک کے ہسپتالوں میں خون کی قلت ختم کرنے کی سب سے بڑی طاقت ہیں۔",
    fullDescUrdu: "طلبہ اور نوجوانوں کے بلڈ ڈونیشن کیمپس نے ہزاروں انسانی جانوں کو نئی زندگی دی ہے۔ جب ایک نوجوان خون عطیہ کرتا ہے تو وہ معاشرے میں ایثار، انسانیت اور خدمت کا روشن پیغام پھیلاتا ہے۔",
    highlightsUrdu: [
      "پاکستان بھر کے کالجز، جامعات اور اسکولوں میں مفت بلڈ کیمپس",
      "نوجوانوں کے لیے مفت میڈیکل چیک اپ اور ہیلتھ کارڈ کی فراہمی",
      "سوشل میڈیا اور نیٹ ورکس کے ذریعے فوری ایمرجنسی نیٹ ورکنگ"
    ],
    image: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-indigo-600",
    badgeText: "text-white",
    icon: "🎓"
  },
  {
    id: 8,
    category: 'plasma',
    tagUrdu: "ہیموفیلیا سنٹر",
    tagEn: "Hemophilia Care",
    titleUrdu: "خون کے بہاؤ کو روکنے والے ضروری اجزاء (پلازما) کی فراہمی",
    titleEn: "Fresh Frozen Plasma for Hemophilia Patients",
    shortDescUrdu: "ہیموفیلیا کے مریضوں میں معمولی چوٹ لگنے پر بھی خون کا بہاؤ نہیں رکتا، جنہیں فریش فروزن پلازما درکار ہوتا ہے۔",
    fullDescUrdu: "ہیموفیلیا ایک موروثی بیماری ہے جس میں خون جمانے والے پروٹین نہیں ہوتے۔ ان مریضوں کو فوری طور پر پلازما اور کرائیو پریسیپیٹیٹ کی منتقلی چاہیے ہوتی ہے ورنہ اندرونی خون بہنے سے جان کو شدید خطرہ لاحق ہو جاتا ہے۔",
    highlightsUrdu: [
      "فاطمید اور سندس فاؤنڈیشن کے رجسٹرڈ ہیموفیلیا مریضوں کی مدد",
      "خون کے پلازما کا الگ عطیہ زندگی کا ضامن",
      "طبی نگرانی میں محفوظ ٹیسٹنگ اور منتقلی"
    ],
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-teal-600",
    badgeText: "text-white",
    icon: "🔬"
  },
  {
    id: 9,
    category: 'disaster',
    tagUrdu: "قومی یکجہتی",
    tagEn: "Disaster Relief",
    titleUrdu: "سیلاب اور آفات کے دوران موبائل بلڈ ڈونیشن کیمپس",
    titleEn: "Disaster & Emergency Mobile Blood Donation Camps",
    shortDescUrdu: "سیلاب، زلزلوں اور قومی بحرانوں میں متاثرہ علاقوں کے ہسپتالوں کو ہنگامی بنیادوں پر خون پہنچایا جاتا ہے۔",
    fullDescUrdu: "پاکستان کی تاریخ گواہ ہے کہ جب بھی قوم پر مشکل وقت آیا، پاکستانی عوام نے دل کھول کر خون کا عطیہ دیا۔ ریڈ کریسنٹ اور ریسکیو 1122 کے اشتراک سے موبائل کیمپس متاثرہ علاقوں میں فوری طور پر پہنچ کر مریضوں کی داد رسی کرتے ہیں۔",
    highlightsUrdu: [
      "موبائل بلڈ وینز کے ذریعے دیہی و دور دراز علاقوں تک رسائی",
      "قومی ایمرجنسی میں مفت اور محفوظ اسٹوریج سسٹم",
      "ہزاروں رضاکاروں کا منظم اور فعال رابطہ نیٹ ورک"
    ],
    image: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-cyan-700",
    badgeText: "text-white",
    icon: "⛺"
  },
  {
    id: 10,
    category: 'rare',
    tagUrdu: "نادر بلڈ گروپس",
    tagEn: "Rare Blood Types",
    titleUrdu: "او نیگیٹو (O-) اور نایاب بلڈ گروپس کے ہیروز کی ضرورت",
    titleEn: "Heroes with Rare & Rh-Negative Blood Groups",
    shortDescUrdu: "او منفی، بی منفی اور اے بی منفی خون آبادی میں صرف ۱ سے ۳ فیصد افراد میں پایا جاتا ہے جن کا عطیہ انمول ہے۔",
    fullDescUrdu: "O-Negative خون 'یونیورسل ڈونر' کہلاتا ہے جو کسی بھی ایمرجنسی مریض کو بغیر کراس میچ کے فوراً لگایا جا سکتا ہے۔ اگر آپ کا بلڈ گروپ منفی (Negative) ہے تو آپ کی ایک رجسٹریشن کسی بھی بے بس مریض کے لیے فرشتے سے کم نہیں۔",
    highlightsUrdu: [
      "O Negative سب کو خون دے سکتا ہے — دنیا کا نایاب ترین تحفہ",
      "پاکستان میں نیگیٹو بلڈ گروپس کے مریضوں کے لیے خصوصی ایمرجنسی الرٹ",
      "پورٹل پر نایاب گروپس کی علیحدہ ترجیحی سرچ فہرست"
    ],
    image: "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=800&q=80",
    badgeBg: "bg-red-700",
    badgeText: "text-white",
    icon: "⭐"
  }
];

interface VisualCampaignSliderProps {
  lang: 'ur' | 'en';
  onPledgeClick: () => void;
  theme?: 'light' | 'dark';
}

export const VisualCampaignSlider: React.FC<VisualCampaignSliderProps> = ({
  lang,
  onPledgeClick,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'slider' | 'gallery'>('slider');

  // Auto-play slider
  useEffect(() => {
    if (viewMode !== 'slider') return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAMPAIGNS_DATA.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [viewMode]);

  const activeCampaign = CAMPAIGNS_DATA[currentSlide];

  const filteredCampaigns = useMemo(() => {
    if (selectedCategory === 'all') return CAMPAIGNS_DATA;
    return CAMPAIGNS_DATA.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="w-full mb-8">
      {/* Title Header with Counter and View Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-rose-600/15 text-rose-600 flex items-center justify-center text-lg shrink-0">
            📸
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm sm:text-base md:text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {lang === 'ur' ? 'آگاہی مہمات اور تصویری گیلری' : 'Awareness Campaigns & Visual Stories'}
              </h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white shadow-xs">
                {lang === 'ur' ? '۱۰ تصویری مہمات' : '10 Photo Causes'}
              </span>
            </div>
            <p className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {lang === 'ur' ? 'تمام ۱۰ مہمات دیکھیں اور کلک کر کے مکمل تصویری معلومات و حقائق جانیں' : 'Explore all 10 causes with real photos, facts & details'}
            </p>
          </div>
        </div>

        {/* View Switcher: Slider or All 10 Grid */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200 dark:border-slate-700/70">
          <button
            onClick={() => setViewMode('slider')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'slider'
                ? 'bg-rose-600 text-white shadow-xs'
                : isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <span>🎞️</span>
            <span>{lang === 'ur' ? 'سلائیڈر ویو' : 'Slider'}</span>
          </button>
          <button
            onClick={() => setViewMode('gallery')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'gallery'
                ? 'bg-rose-600 text-white shadow-xs'
                : isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <span>🖼️</span>
            <span>{lang === 'ur' ? 'تمام ۱۰ تصاویر' : 'All 10 Grid'}</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: HERO FEATURED SLIDER */}
      {viewMode === 'slider' && (
        <div className="space-y-3">
          {/* Main Slide Card */}
          <div
            onClick={() => setSelectedCampaign(activeCampaign)}
            className={`group relative rounded-3xl overflow-hidden cursor-pointer border transition-all duration-300 shadow-md ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            {/* Image Banner */}
            <div className="relative h-60 sm:h-80 md:h-96 w-full overflow-hidden">
              <img
                src={activeCampaign.image}
                alt={activeCampaign.titleUrdu}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

              {/* Tag & Counter Badges */}
              <div className="absolute top-3 inset-x-3 sm:inset-x-4 flex items-center justify-between z-10">
                <span className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full shadow-lg backdrop-blur-xs ${activeCampaign.badgeBg} ${activeCampaign.badgeText}`}>
                  <span>{activeCampaign.icon}</span>
                  <span>{lang === 'ur' ? activeCampaign.tagUrdu : activeCampaign.tagEn}</span>
                </span>

                <span className="bg-black/60 backdrop-blur-md text-white text-xs font-black px-3 py-1 rounded-full border border-white/20">
                  {currentSlide + 1} / {CAMPAIGNS_DATA.length}
                </span>
              </div>

              {/* Slide Navigation Arrows */}
              <div className="absolute inset-y-0 inset-x-2 flex items-center justify-between pointer-events-none z-10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlide((prev) => (prev === 0 ? CAMPAIGNS_DATA.length - 1 : prev - 1));
                  }}
                  className="pointer-events-auto w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center font-bold text-base sm:text-lg backdrop-blur-md border border-white/20 transition hover:scale-110 active:scale-95 cursor-pointer"
                  title="Previous"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlide((prev) => (prev + 1) % CAMPAIGNS_DATA.length);
                  }}
                  className="pointer-events-auto w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center font-bold text-base sm:text-lg backdrop-blur-md border border-white/20 transition hover:scale-110 active:scale-95 cursor-pointer"
                  title="Next"
                >
                  ›
                </button>
              </div>

              {/* Text Information on Image */}
              <div className="absolute bottom-3 sm:bottom-4 inset-x-3 sm:inset-x-6 text-white z-10">
                <h4 className="text-base sm:text-xl md:text-2xl font-black leading-tight drop-shadow-md mb-1.5">
                  {lang === 'ur' ? activeCampaign.titleUrdu : activeCampaign.titleEn}
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 drop-shadow-sm max-w-3xl mb-2.5">
                  {activeCampaign.shortDescUrdu}
                </p>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black px-3.5 py-1.5 rounded-xl shadow-md transition">
                    <span>🔍</span>
                    <span>{lang === 'ur' ? 'تفصیل و تصاویر دیکھیں' : 'View Full Details & Photos'}</span>
                  </span>
                  <span className="text-[11px] text-white/80 bg-black/40 px-2.5 py-1 rounded-lg backdrop-blur-xs font-bold">
                    {lang === 'ur' ? 'پورٹل پر کلک کریں' : 'Tap to expand'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnails Row (All 10 Pictures Horizontal Scroller) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
            {CAMPAIGNS_DATA.map((camp, idx) => (
              <button
                key={camp.id}
                onClick={() => setCurrentSlide(idx)}
                className={`relative shrink-0 rounded-xl overflow-hidden transition-all duration-200 cursor-pointer border-2 ${
                  currentSlide === idx
                    ? 'border-rose-600 scale-105 shadow-md shadow-rose-600/30'
                    : 'border-transparent opacity-70 hover:opacity-100 hover:scale-102'
                }`}
                style={{ width: '80px', height: '52px' }}
                title={camp.titleUrdu}
              >
                <img
                  src={camp.image}
                  alt={camp.titleUrdu}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/30" />
                <span className="absolute bottom-1 right-1 text-[9px] font-black text-white bg-black/60 px-1 rounded">
                  #{camp.id}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: ALL 10 CARDS GRID */}
      {viewMode === 'gallery' && (
        <div className="space-y-4">
          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 transition cursor-pointer border ${
                selectedCategory === 'all'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {lang === 'ur' ? 'تمام ۱۰ مہمات' : 'All 10 Causes'}
            </button>
            <button
              onClick={() => setSelectedCategory('thalassemia')}
              className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 transition cursor-pointer border ${
                selectedCategory === 'thalassemia'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {lang === 'ur' ? 'تھیلیسیمیا بچے' : 'Thalassemia'}
            </button>
            <button
              onClick={() => setSelectedCategory('emergency')}
              className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 transition cursor-pointer border ${
                selectedCategory === 'emergency'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {lang === 'ur' ? 'حادثات و ایمرجنسی' : 'Accidents'}
            </button>
            <button
              onClick={() => setSelectedCategory('maternity')}
              className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 transition cursor-pointer border ${
                selectedCategory === 'maternity'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {lang === 'ur' ? 'زچہ و بچہ' : 'Maternity'}
            </button>
            <button
              onClick={() => setSelectedCategory('cancer')}
              className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 transition cursor-pointer border ${
                selectedCategory === 'cancer'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {lang === 'ur' ? 'کینسر و پلیٹلیٹس' : 'Cancer & Platelets'}
            </button>
            <button
              onClick={() => setSelectedCategory('youth')}
              className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 transition cursor-pointer border ${
                selectedCategory === 'youth'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {lang === 'ur' ? 'نوجوان و طلبا' : 'Youth Drives'}
            </button>
            <button
              onClick={() => setSelectedCategory('rare')}
              className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 transition cursor-pointer border ${
                selectedCategory === 'rare'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {lang === 'ur' ? 'نادر بلڈ گروپس' : 'Rare Types'}
            </button>
          </div>

          {/* Full Grid of All 10 Picture Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            {filteredCampaigns.map((camp) => (
              <div
                key={camp.id}
                onClick={() => setSelectedCampaign(camp)}
                className={`group relative rounded-2xl overflow-hidden cursor-pointer border transition-all duration-300 transform active:scale-98 flex flex-col justify-between shadow-xs ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 hover:border-slate-700 hover:shadow-lg hover:shadow-rose-950/20'
                    : 'bg-white border-slate-200 hover:border-rose-300 hover:shadow-md'
                }`}
              >
                {/* Image Container with Tag Badge */}
                <div className="relative h-28 sm:h-36 overflow-hidden">
                  <img
                    src={camp.image}
                    alt={camp.titleUrdu}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                  {/* Badge */}
                  <div className="absolute top-2 right-2 z-10">
                    <span className={`inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full shadow-md ${camp.badgeBg} ${camp.badgeText}`}>
                      <span>{camp.icon}</span>
                      <span>{lang === 'ur' ? camp.tagUrdu : camp.tagEn}</span>
                    </span>
                  </div>

                  {/* Quick Click Hint */}
                  <div className="absolute bottom-1.5 left-2 right-2 text-left rtl:text-right">
                    <span className="text-[9px] sm:text-[10px] font-bold text-white/90 bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-md inline-block">
                      {lang === 'ur' ? '🔍 تفصیل دیکھیں' : '🔍 View Facts'}
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className={`text-xs sm:text-sm font-black line-clamp-2 leading-snug mb-1 ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}>
                      {lang === 'ur' ? camp.titleUrdu : camp.titleEn}
                    </h4>
                    <p className={`text-[11px] line-clamp-2 leading-relaxed ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      {camp.shortDescUrdu}
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-dashed flex items-center justify-between text-[11px] font-bold text-rose-600 border-slate-200 dark:border-slate-800">
                    <span>{lang === 'ur' ? 'پاپ اپ کھولیں' : 'Open Popup'}</span>
                    <span className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">←</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INTERACTIVE DETAILED POPUP MODAL (When any card is tapped) */}
      {selectedCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div
            className={`relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border transition-all max-h-[92vh] flex flex-col ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Header Image in Popup */}
            <div className="relative h-44 sm:h-52 shrink-0">
              <img
                src={selectedCampaign.image}
                alt={selectedCampaign.titleUrdu}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

              {/* Close Button */}
              <button
                onClick={() => setSelectedCampaign(null)}
                className="absolute top-3 left-3 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center font-bold text-base cursor-pointer backdrop-blur-xs transition"
              >
                ✕
              </button>

              {/* Badge & Title on Image */}
              <div className="absolute bottom-3 inset-x-4 text-white">
                <span className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-1.5 shadow-md ${selectedCampaign.badgeBg} ${selectedCampaign.badgeText}`}>
                  <span>{selectedCampaign.icon}</span>
                  <span>{lang === 'ur' ? selectedCampaign.tagUrdu : selectedCampaign.tagEn}</span>
                </span>
                <h3 className="text-base sm:text-xl font-black leading-tight text-white drop-shadow-sm">
                  {lang === 'ur' ? selectedCampaign.titleUrdu : selectedCampaign.titleEn}
                </h3>
              </div>
            </div>

            {/* Scrollable Popup Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {/* Full Description */}
              <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {selectedCampaign.fullDescUrdu}
              </p>

              {/* Key Highlights */}
              <div className={`p-3.5 sm:p-4 rounded-2xl border ${
                isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-rose-50/70 border-rose-200/70'
              }`}>
                <h4 className="text-xs font-black text-rose-600 mb-2 flex items-center gap-1.5">
                  <span>⭐</span>
                  <span>{lang === 'ur' ? 'اہم معلومات اور حقائق' : 'Key Facts & Information'}</span>
                </h4>
                <ul className="space-y-2">
                  {selectedCampaign.highlightsUrdu.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs font-medium">
                      <span className="text-emerald-500 font-bold shrink-0">✓</span>
                      <span className={isDark ? 'text-slate-300' : 'text-slate-800'}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons inside Popup */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={() => {
                    setSelectedCampaign(null);
                    onPledgeClick();
                  }}
                  className="flex-1 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-lg shadow-rose-600/30 transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>❤️</span>
                  <span>{lang === 'ur' ? 'میں خون کا عطیہ دینے کا عہد کرتا ہوں' : 'Take Blood Donation Pledge'}</span>
                </button>
                <button
                  onClick={() => setSelectedCampaign(null)}
                  className={`py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer border ${
                    isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                >
                  {lang === 'ur' ? 'بند کریں' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
