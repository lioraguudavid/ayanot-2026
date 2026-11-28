import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import {
  BookOpen,
  Youtube,
  Music,
  FileText,
  Utensils,
  Plus,
  Search,
  Heart,
  Share2,
  ExternalLink,
  Clock,
  X,
  Check,
  Sparkles,
  GraduationCap,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  Pencil,
} from 'lucide-react';

const firebaseConfig = {
  apiKey: 'AIzaSyDRQrUM-iSasChyaMCnMdTGBkF51qEXHNE',
  authDomain: 'ayanot-2026.firebaseapp.com',
  projectId: 'ayanot-2026',
  storageBucket: 'ayanot-2026.firebasestorage.app',
  messagingSenderId: '351119668982',
  appId: '1:351119668982:web:b85129ccb6f5ba95f3ded7',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const YEARS_AND_COURSES = {
  "שנה א'": [
    'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס',
    'המשגה גוף ונפש',
    'התמקדות + התמקדות ככלי טיפולי',
  ],
  "שנה ב'": ['קורס 1', 'קורס 2', 'קורס 3'],
  "שנה ג'": ['קורס 1', 'קורס 2', 'קורס 3'],
  "שנה ד'": ['קורס 1', 'קורס 2', 'קורס 3'],
};

const STUDY_CATEGORIES = [
  { id: 'all', label: 'הכל', icon: Sparkles },
  { id: 'material', label: 'חומרי לימוד', icon: FileText },
  { id: 'book', label: 'ספרים', icon: BookOpen },
  { id: 'youtube', label: 'יוטיוב', icon: Youtube },
  { id: 'spotify', label: 'ספוטיפיי', icon: Music },
];

const DIETARY_TAGS = [
  'צמחוני',
  'טבעוני',
  'ללא גלוטן',
  'מתוקים',
  'סלטים',
  'מהיר להכנה',
];

export default function App() {
  const [activeSpace, setActiveSpace] = useState('library');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(null);

  const [selectedYear, setSelectedYear] = useState("שנה א'");
  const [selectedCourse, setSelectedCourse] = useState(
    'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס'
  );
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedDietTag, setSelectedDietTag] = useState('all');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const [formSpace, setFormSpace] = useState('library');
  const [formCategory, setFormCategory] = useState('book');
  const [formYear, setFormYear] = useState("שנה א'");
  const [formCourse, setFormCourse] = useState(
    'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס'
  );
  const [formTitle, setFormTitle] = useState('');
  const [formCreator, setFormCreator] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formNote, setFormNote] = useState('');
  const [formQuote, setFormQuote] = useState('');
  const [formDuration, setFormDuration] = useState('');
  const [formRecommendedBy, setFormRecommendedBy] = useState('');
  const [formPrepTime, setFormPrepTime] = useState('');
  const [formDietTags, setFormDietTags] = useState([]);
  const [formIngredients, setFormIngredients] = useState('');
  const [formInstructions, setFormInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'ayanot_items'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setItems(fetched);
        setLoading(false);
        setDbError(null);
      },
      (error) => {
        console.error('Firestore error:', error);
        setDbError(
          'לא הצלחנו להתחבר למסד הנתונים. ודאי שכללי הגישה ב-Firestore מאפשרים קריאה וכתיבה.'
        );
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleYearChange = (year) => {
    setSelectedYear(year);
    if (year === 'all') {
      setSelectedCourse('all');
    } else {
      setSelectedCourse(YEARS_AND_COURSES[year][0]);
    }
  };

  const resetForm = () => {
    setFormTitle('');
    setFormCreator('');
    setFormUrl('');
    setFormNote('');
    setFormQuote('');
    setFormDuration('');
    setFormRecommendedBy('');
    setFormPrepTime('');
    setFormDietTags([]);
    setFormIngredients('');
    setFormInstructions('');
  };

  const openAddModal = () => {
    setEditingItem(null);
    resetForm();
    setFormSpace(activeSpace);
    setFormCategory('book');
    setFormYear(selectedYear === 'all' ? "שנה א'" : selectedYear);
    setFormCourse(
      selectedYear === 'all'
        ? YEARS_AND_COURSES["שנה א'"][0]
        : selectedCourse === 'all'
        ? YEARS_AND_COURSES[selectedYear][0]
        : selectedCourse
    );
    setIsAddModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormSpace(item.space || 'library');
    setFormCategory(item.category || 'book');
    setFormYear(item.year || "שנה א'");
    setFormCourse(item.course || YEARS_AND_COURSES["שנה א'"][0]);
    setFormTitle(item.title || '');
    setFormCreator(item.creator || '');
    setFormUrl(item.url || '');
    setFormNote(item.note || '');
    setFormQuote(item.quote || '');
    setFormDuration(item.duration || '');
    setFormRecommendedBy(item.recommendedBy || '');
    setFormPrepTime(item.prepTime || '');
    setFormDietTags(Array.isArray(item.dietTags) ? item.dietTags : []);
    setFormIngredients(
      Array.isArray(item.ingredients) ? item.ingredients.join('\n') : ''
    );
    setFormInstructions(item.instructions || '');
    setIsAddModalOpen(true);
  };

  const closeFormModal = () => {
    setIsAddModalOpen(false);
    setEditingItem(null);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    setSubmitting(true);

    try {
      const payload =
        formSpace === 'library'
          ? {
              space: 'library',
              category: formCategory,
              year: formYear,
              course: formCourse,
              title: formTitle.trim(),
              creator: formCreator.trim(),
              url: formUrl.trim(),
              note: formNote.trim(),
              quote: formQuote.trim(),
              duration: formDuration.trim(),
              recommendedBy: formRecommendedBy.trim(),
            }
          : {
              space: 'kitchen',
              category: 'recipe',
              title: formTitle.trim(),
              prepTime: formPrepTime.trim(),
              dietTags: formDietTags,
              note: formNote.trim(),
              ingredients: formIngredients
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean),
              instructions: formInstructions.trim(),
              recommendedBy: formRecommendedBy.trim(),
            };

      if (editingItem) {
        const itemRef = doc(db, 'ayanot_items', editingItem.id);
        await updateDoc(itemRef, payload);
      } else {
        await addDoc(collection(db, 'ayanot_items'), {
          ...payload,
          likes: 0,
          createdAt: serverTimestamp(),
        });
      }

      closeFormModal();
    } catch (err) {
      alert('שגיאה בשמירת הפריט. בדקי שהרשאות Firestore מאפשרות כתיבה.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (id) => {
    try {
      const itemRef = doc(db, 'ayanot_items', id);
      await updateDoc(itemRef, { likes: increment(1) });
    } catch (err) {
      console.error('Error liking item:', err);
    }
  };

  const handleShareWhatsApp = (item) => {
    const text =
      item.space === 'kitchen'
        ? `🍲 *המתכונים שלנו:* ${item.title}\n${
            item.note ? item.note + '\n' : ''
          }לצפייה במתכון המלא באתר המחזור: ${window.location.href}`
        : `🌿 *המלצה מקמפוס עיינות (${item.course}):*\n*${item.title}*${
            item.creator ? ` - ${item.creator}` : ''
          }\n${item.note ? item.note + '\n' : ''}${
            item.url ? item.url : window.location.href
          }`;

    if (navigator.share) {
      navigator.share({ title: item.title, text }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (item.space !== activeSpace) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.title || ''} ${item.creator || ''} ${item.note || ''} ${
          item.recommendedBy || ''
        } ${item.course || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (activeSpace === 'library') {
        if (selectedYear !== 'all' && item.year !== selectedYear) return false;
        if (selectedCourse !== 'all' && item.course !== selectedCourse) return false;
        if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      } else {
        if (
          selectedDietTag !== 'all' &&
          (!item.dietTags || !item.dietTags.includes(selectedDietTag))
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    items,
    activeSpace,
    searchQuery,
    selectedYear,
    selectedCourse,
    selectedCategory,
    selectedDietTag,
  ]);

  const toggleDietTag = (tag) => {
    setFormDietTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C332E] pb-24 md:pb-12">
      <header className="bg-white/90 backdrop-blur-md border-b border-[#E6E0D6] sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#4A6B5D] text-white flex items-center justify-center shadow-sm shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold text-[#2C332E] leading-tight">
                המרחב המשותף • קמפוס עיינות
              </h1>
              <p className="text-xs text-[#6B756E]">
                פסיכותרפיה גופנית נפשית מבוססת מיינדפולנס • מחזור 2026
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center bg-[#F2EDE4] p-1 rounded-xl">
            <button
              onClick={() => setActiveSpace('library')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeSpace === 'library'
                  ? 'bg-white text-[#4A6B5D] shadow-sm'
                  : 'text-[#6B756E] hover:text-[#2C332E]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              ספריית הלימוד
            </button>
            <button
              onClick={() => setActiveSpace('kitchen')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeSpace === 'kitchen'
                  ? 'bg-white text-[#B86B35] shadow-sm'
                  : 'text-[#6B756E] hover:text-[#2C332E]'
              }`}
            >
              <Utensils className="w-4 h-4" />
              המתכונים שלנו
            </button>
          </div>

          <button
            onClick={openAddModal}
            className="hidden md:flex items-center gap-2 bg-[#4A6B5D] hover:bg-[#3B574B] text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            {activeSpace === 'library' ? 'הוספת תוכן / המלצה' : 'הוספת מתכון'}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-5">
        {dbError && (
          <div className="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>{dbError}</div>
          </div>
        )}

        <section className="bg-white rounded-2xl border border-[#E6E0D6] p-4 mb-6 shadow-sm space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8A948D] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeSpace === 'library'
                  ? 'חיפוש ספר, הרצאה, שיר, חומר לימוד או שם ממליץ/ה...'
                  : 'חיפוש מתכון, מצרך או שם ממליץ/ה...'
              }
              className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl pr-10 pl-4 py-2.5 text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>

          {activeSpace === 'library' ? (
            <>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <span className="text-xs font-semibold text-[#6B756E] shrink-0">שנה:</span>
                {Object.keys(YEARS_AND_COURSES).map((year) => (
                  <button
                    key={year}
                    onClick={() => handleYearChange(year)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                      selectedYear === year
                        ? 'bg-[#4A6B5D] text-white shadow-sm'
                        : 'bg-[#F2EDE4] text-[#4E5751] hover:bg-[#E7E0D4]'
                    }`}
                  >
                    {year}
                  </button>
                ))}
                <button
                  onClick={() => handleYearChange('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                    selectedYear === 'all'
                      ? 'bg-[#4A6B5D] text-white shadow-sm'
                      : 'bg-[#F2EDE4] text-[#4E5751] hover:bg-[#E7E0D4]'
                  }`}
                >
                  כל השנים
                </button>
              </div>

              {selectedYear !== 'all' && (
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 pb-1">
                  <span className="text-xs font-semibold text-[#6B756E] shrink-0">קורס:</span>
                  {YEARS_AND_COURSES[selectedYear].map((course) => (
                    <button
                      key={course}
                      onClick={() => setSelectedCourse(course)}
                      className={`w-full sm:w-auto text-right sm:text-center px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        selectedCourse === course
                          ? 'bg-[#E3ECE7] text-[#2F4F41] border border-[#4A6B5D]/30'
                          : 'bg-[#FAF8F5] text-[#5C665F] border border-[#E6E0D6] hover:bg-[#F2EDE4]'
                      }`}
                    >
                      {course}
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedCourse('all')}
                    className={`w-full sm:w-auto text-right sm:text-center px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-medium transition-all ${
                      selectedCourse === 'all'
                        ? 'bg-[#E3ECE7] text-[#2F4F41] border border-[#4A6B5D]/30'
                        : 'text-[#6B756E] hover:text-[#2C332E]'
                    }`}
                  >
                    כל הקורסים בשנה
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2 overflow-x-auto pt-1 border-t border-[#F0EBE1] no-scrollbar">
                {STUDY_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                        selectedCategory === cat.id
                          ? 'bg-[#2C332E] text-white'
                          : 'text-[#5C665F] hover:bg-[#F2EDE4]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => setSelectedDietTag('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                  selectedDietTag === 'all'
                    ? 'bg-[#B86B35] text-white'
                    : 'bg-[#F2EDE4] text-[#5C665F]'
                }`}
              >
                כל המתכונים
              </button>
              {DIETARY_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedDietTag(tag)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                    selectedDietTag === tag
                      ? 'bg-[#B86B35] text-white'
                      : 'bg-[#FAF8F5] border border-[#E6E0D6] text-[#5C665F]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </section>

        {loading ? (
          <div className="text-center py-16 text-[#6B756E] text-sm">טוען נתונים מהענן...</div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-[#D6CEC2] p-10 text-center max-w-lg mx-auto my-8">
            <div className="w-12 h-12 rounded-2xl bg-[#F2EDE4] text-[#4A6B5D] flex items-center justify-center mx-auto mb-3">
              {activeSpace === 'library' ? (
                <BookOpen className="w-6 h-6" />
              ) : (
                <Utensils className="w-6 h-6 text-[#B86B35]" />
              )}
            </div>
            <h3 className="text-base font-bold text-[#2C332E] mb-1">
              {activeSpace === 'library'
                ? 'עדיין אין פריטים בקטגוריה זו'
                : 'המתכונים שלנו מחכים למתכון הראשון'}
            </h3>
            <p className="text-sm text-[#6B756E] mb-5 leading-relaxed">
              {activeSpace === 'library'
                ? 'זה המקום לרכז סיכומי שיעור, ספרים מעוררי השראה, סרטוני יוטיוב ופלייליסטים של ספוטיפיי עבור המחזור.'
                : 'הכנת משהו טעים להפסקה בדשא של עיינות או לריטריט? שתפי את המתכון עם כולם.'}
            </p>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 bg-[#4A6B5D] hover:bg-[#3B574B] text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              {activeSpace === 'library' ? 'הוספת הפריט הראשון' : 'הוספת המתכון הראשון'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) =>
              item.space === 'kitchen' ? (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#E6DDD0] p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between border-r-4 border-r-[#B86B35]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B86B35] bg-[#FDF4EC] px-2.5 py-1 rounded-lg">
                        <Utensils className="w-3.5 h-3.5" />
                        המתכונים שלנו
                      </span>
                      {item.prepTime && (
                        <span className="inline-flex items-center gap-1 text-xs text-[#6B756E]">
                          <Clock className="w-3.5 h-3.5" />
                          {item.prepTime}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#2C332E] mb-1.5">{item.title}</h3>

                    {item.dietTags && item.dietTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {item.dietTags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] font-medium bg-[#FAF5EE] text-[#8C5327] px-2 py-0.5 rounded-md border border-[#EFE2D3]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {item.note && (
                      <p className="text-sm text-[#4E5751] leading-relaxed mb-4">{item.note}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F2EDE4] flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        setSelectedRecipe(item);
                        setCheckedIngredients({});
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#B86B35] hover:text-[#965324] bg-[#FDF4EC] px-3 py-2 rounded-xl"
                    >
                      למתכון המלא
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      {item.recommendedBy && (
                        <span className="text-xs text-[#7D8780] ml-1">מאת {item.recommendedBy}</span>
                      )}
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-[#6B756E] hover:text-[#4A6B5D] rounded-lg hover:bg-[#F2EDE4]"
                        title="עריכת מתכון"
                        aria-label="עריכת מתכון"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleLike(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-[#6B756E] hover:text-rose-600 px-2 py-1.5 rounded-lg hover:bg-rose-50"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>{item.likes || 0}</span>
                      </button>
                      <button
                        onClick={() => handleShareWhatsApp(item)}
                        className="p-1.5 text-[#6B756E] hover:text-[#4A6B5D] rounded-lg hover:bg-[#F2EDE4]"
                        title="שיתוף לוואטסאפ"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Share2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ) : (
                <article
                  key={item.id}
                  className={`bg-white rounded-2xl border border-[#E6E0D6] p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between border-r-4 ${
                    item.category === 'book'
                      ? 'border-r-[#4A6B5D]'
                      : item.category === 'youtube'
                      ? 'border-r-[#C45D47]'
                      : item.category === 'spotify'
                      ? 'border-r-[#2E7D5B]'
                      : 'border-r-[#5B728A]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                      <span className="text-[11px] font-semibold text-[#5C665F] bg-[#F2EDE4] px-2.5 py-1 rounded-lg">
                        {item.year} • {item.course}
                      </span>
                      <span className="text-xs font-semibold text-[#4A6B5D] flex items-center gap-1">
                        {item.category === 'book' && <BookOpen className="w-3.5 h-3.5" />}
                        {item.category === 'youtube' && (
                          <Youtube className="w-3.5 h-3.5 text-[#C45D47]" />
                        )}
                        {item.category === 'spotify' && (
                          <Music className="w-3.5 h-3.5 text-[#2E7D5B]" />
                        )}
                        {item.category === 'material' && (
                          <FileText className="w-3.5 h-3.5 text-[#5B728A]" />
                        )}
                        {
                          STUDY_CATEGORIES.find((c) => c.id === item.category)?.label ||
                          'תוכן לימודי'
                        }
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#2C332E] leading-snug mb-1">
                      {item.title}
                    </h3>

                    {item.creator && (
                      <p className="text-xs font-medium text-[#6B756E] mb-2.5">{item.creator}</p>
                    )}

                    {item.quote && (
                      <blockquote className="my-3 pr-3 border-r-2 border-[#4A6B5D]/40 text-xs italic text-[#4E5751] bg-[#FAF8F5] p-2.5 rounded-l-lg">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    )}

                    {item.note && (
                      <p className="text-sm text-[#4E5751] leading-relaxed mb-3">{item.note}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F2EDE4] flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                            item.category === 'youtube'
                              ? 'bg-[#FDF1EE] text-[#C45D47] hover:bg-[#FADFD9]'
                              : item.category === 'spotify'
                              ? 'bg-[#EBF7F1] text-[#2E7D5B] hover:bg-[#D7EFE3]'
                              : 'bg-[#EBF1EE] text-[#4A6B5D] hover:bg-[#DCE7E1]'
                          }`}
                        >
                          {item.category === 'youtube'
                            ? 'צפייה ביוטיוב'
                            : item.category === 'spotify'
                            ? 'האזנה בספוטיפיי'
                            : item.category === 'material'
                            ? 'פתיחת חומר הלימוד'
                            : 'קישור לפריט'}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {item.duration && (
                        <span className="text-xs text-[#7D8780] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {item.duration}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 mr-auto">
                      {item.recommendedBy && (
                        <span className="text-xs text-[#7D8780] ml-1">מאת {item.recommendedBy}</span>
                      )}
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-[#6B756E] hover:text-[#4A6B5D] rounded-lg hover:bg-[#F2EDE4]"
                        title="עריכת פריט"
                        aria-label="עריכת פריט"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleLike(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-[#6B756E] hover:text-rose-600 px-2 py-1.5 rounded-lg hover:bg-rose-50"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>{item.likes || 0}</span>
                      </button>
                      <button
                        onClick={() => handleShareWhatsApp(item)}
                        className="p-1.5 text-[#6B756E] hover:text-[#4A6B5D] rounded-lg hover:bg-[#F2EDE4]"
                        title="שיתוף לוואטסאפ"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#E6E0D6] px-4 py-2 flex items-center justify-around z-30">
        <button
          onClick={() => setActiveSpace('library')}
          className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl text-xs font-semibold ${
            activeSpace === 'library' ? 'text-[#4A6B5D]' : 'text-[#7D8780]'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          ספריית לימוד
        </button>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center w-12 h-12 -mt-6 rounded-2xl bg-[#4A6B5D] text-white shadow-lg active:scale-95 transition-transform"
          aria-label="הוספת פריט"
        >
          <Plus className="w-6 h-6" />
        </button>

        <button
          onClick={() => setActiveSpace('kitchen')}
          className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl text-xs font-semibold ${
            activeSpace === 'kitchen' ? 'text-[#B86B35]' : 'text-[#7D8780]'
          }`}
        >
          <Utensils className="w-5 h-5" />
          המתכונים שלנו
        </button>
      </nav>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl md:rounded-3xl max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#2C332E]">
                {editingItem ? 'עריכת פריט קיים' : 'שיתוף עם מחזור 2026'}
              </h2>
              <button
                onClick={closeFormModal}
                className="p-2 rounded-xl text-[#6B756E] hover:bg-[#F2EDE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!editingItem && (
              <div className="grid grid-cols-2 gap-2 bg-[#F2EDE4] p-1 rounded-xl mb-5">
                <button
                  type="button"
                  onClick={() => setFormSpace('library')}
                  className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
                    formSpace === 'library'
                      ? 'bg-white text-[#4A6B5D] shadow-sm'
                      : 'text-[#6B756E]'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  ספריית הלימוד
                </button>
                <button
                  type="button"
                  onClick={() => setFormSpace('kitchen')}
                  className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
                    formSpace === 'kitchen'
                      ? 'bg-white text-[#B86B35] shadow-sm'
                      : 'text-[#6B756E]'
                  }`}
                >
                  <Utensils className="w-4 h-4" />
                  המתכונים שלנו
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {formSpace === 'library' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1.5">
                      סוג התוכן
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {STUDY_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setFormCategory(cat.id)}
                          className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                            formCategory === cat.id
                              ? 'bg-[#E3ECE7] border-[#4A6B5D] text-[#2F4F41]'
                              : 'bg-[#FAF8F5] border-[#E6E0D6] text-[#5C665F]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#4E5751] mb-1">שנה</label>
                      <select
                        value={formYear}
                        onChange={(e) => {
                          setFormYear(e.target.value);
                          setFormCourse(YEARS_AND_COURSES[e.target.value][0]);
                        }}
                        className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3 py-2 text-xs font-medium"
                      >
                        {Object.keys(YEARS_AND_COURSES).map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4E5751] mb-1">קורס</label>
                      <select
                        value={formCourse}
                        onChange={(e) => setFormCourse(e.target.value)}
                        className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3 py-2 text-xs font-medium"
                      >
                        {YEARS_AND_COURSES[formYear].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1">
                      כותרת / שם הפריט *
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="למשל: הגוף זוכר / סיכום שיעור 2 / פלייליסט לנשימה"
                      className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#4E5751] mb-1">
                        מחבר / אמן / מרצה
                      </label>
                      <input
                        type="text"
                        value={formCreator}
                        onChange={(e) => setFormCreator(e.target.value)}
                        placeholder="שם היוצר/ת"
                        className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4E5751] mb-1">
                        משך (אופציונלי)
                      </label>
                      <input
                        type="text"
                        value={formDuration}
                        onChange={(e) => setFormDuration(e.target.value)}
                        placeholder="למשל: 18 דק'"
                        className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1">
                      קישור (יוטיוב, ספוטיפיי, Google Drive וכו')
                    </label>
                    <input
                      type="url"
                      value={formUrl}
                      onChange={(e) => setFormUrl(e.target.value)}
                      placeholder="https://..."
                      dir="ltr"
                      className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm text-left"
                    />
                  </div>

                  {formCategory === 'book' && (
                    <div>
                      <label className="block text-xs font-bold text-[#4E5751] mb-1">
                        ציטוט נבחר מהספר (אופציונלי)
                      </label>
                      <textarea
                        rows={2}
                        value={formQuote}
                        onChange={(e) => setFormQuote(e.target.value)}
                        placeholder="משפט שנשאר איתך..."
                        className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1">
                      הערה אישית / הקשר לשיעור
                    </label>
                    <textarea
                      rows={2}
                      value={formNote}
                      onChange={(e) => setFormNote(e.target.value)}
                      placeholder="למה כדאי להכיר את זה?"
                      className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1">
                      שם המתכון *
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="למשל: מאפינס ירקות קלויים / עוגיות טחינה"
                      className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1">
                      זמן הכנה
                    </label>
                    <input
                      type="text"
                      value={formPrepTime}
                      onChange={(e) => setFormPrepTime(e.target.value)}
                      placeholder="למשל: 25 דקות"
                      className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1.5">
                      תגיות
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {DIETARY_TAGS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleDietTag(tag)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                            formDietTags.includes(tag)
                              ? 'bg-[#FDF4EC] border-[#B86B35] text-[#B86B35]'
                              : 'bg-[#FAF8F5] border-[#E6E0D6] text-[#5C665F]'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1">
                      תיאור קצר
                    </label>
                    <input
                      type="text"
                      value={formNote}
                      onChange={(e) => setFormNote(e.target.value)}
                      placeholder="שורה קצרה על המנה..."
                      className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1">
                      מצרכים (כל מצרך בשורה נפרדת)
                    </label>
                    <textarea
                      rows={4}
                      value={formIngredients}
                      onChange={(e) => setFormIngredients(e.target.value)}
                      placeholder={'כוס קמח שקדים\n2 ביצים\nחצי כפית מלח'}
                      className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4E5751] mb-1">
                      אופן ההכנה
                    </label>
                    <textarea
                      rows={4}
                      value={formInstructions}
                      onChange={(e) => setFormInstructions(e.target.value)}
                      placeholder="שלבי ההכנה..."
                      className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#4E5751] mb-1">
                  השם שלך (אופציונלי)
                </label>
                <input
                  type="text"
                  value={formRecommendedBy}
                  onChange={(e) => setFormRecommendedBy(e.target.value)}
                  placeholder="מי משתף/ת?"
                  className="w-full bg-[#FAF8F5] border border-[#E6E0D6] rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#4A6B5D] hover:bg-[#3B574B] disabled:opacity-50 text-white py-3 rounded-xl text-sm font-bold shadow-sm transition-all"
              >
                {submitting
                  ? 'שומר בענן...'
                  : editingItem
                  ? 'שמירת השינויים'
                  : 'פרסום באתר המחזור'}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedRecipe && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl md:rounded-3xl max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="text-xs font-bold text-[#B86B35]">המתכונים שלנו</span>
                <h2 className="text-xl font-bold text-[#2C332E]">{selectedRecipe.title}</h2>
              </div>
              <button
                onClick={() => setSelectedRecipe(null)}
                className="p-2 rounded-xl text-[#6B756E] hover:bg-[#F2EDE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 && (
              <div className="mb-5">
                <h3 className="text-sm font-bold text-[#2C332E] mb-2">
                  מצרכים (לחצי לסימון תוך כדי הכנה):
                </h3>
                <ul className="space-y-2">
                  {selectedRecipe.ingredients.map((ing, idx) => {
                    const checked = !!checkedIngredients[idx];
                    return (
                      <li
                        key={idx}
                        onClick={() =>
                          setCheckedIngredients((onClick={() =>
                        setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-sm cursor-pointer transition-all ${
                        checked
                          ? 'bg-[#F5F3EF] border-transparent text-[#8A948D] line-through'
                          : 'bg-[#FAF8F5] border-[#E6E0D6] text-[#2C332E]'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          checked ? 'text-[#4A6B5D]' : 'text-[#C5BDB0]'
                        }`}
                      />
                      {ing}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {selectedRecipe.instructions && (
            <div className="mb-5">
              <h3 className="text-sm font-bold text-[#2C332E] mb-2">אופן ההכנה:</h3>
              <div className="bg-[#FAF8F5] rounded-2xl p-4 text-sm text-[#3E4741] whitespace-pre-line leading-relaxed border border-[#E6E0D6]">
                {selectedRecipe.instructions}
              </div>
            </div>
          )}

          <button
            onClick={() => handleShareWhatsApp(selectedRecipe)}
            className="w-full flex items-center justify-center gap-2 bg-[#B86B35] hover:bg-[#9E5A2B] text-white py-3 rounded-xl text-sm font-bold"
          >
            <Share2 className="w-4 h-4" />
            שיתוף המתכון בוואטסאפ
          </button>
        </div>
      </div>
    )}
  </div>
);
}
