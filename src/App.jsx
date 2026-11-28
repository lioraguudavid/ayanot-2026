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
          'לא הצלחנו להתחבר למסד הנתונים. ודאי שב-Firebase הגדרת Firestore במצב Test Mode.'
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
        ? `🍲 *מתכון מהמטבחון של עיינות:* ${item.title}\n${
            item.note ? item.note + '\n' : ''
          }לצפייה במתכון המלא באתר המחזור: ${window.location.href}` : `🌿 *המלצה מקמפוס עיינות (${item.course}):*\n*${item.title}*${
            item.creator ? ` - ${item.creator}` : ''
          }\n${item.note ? item.note + '\n' : ''}${
            item.url ? item.url : window.location.href
          }`;

    if (navigator.share) {
      navigator.share({ title: item.title, text }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank'); setCopiedId(item.id); setTimeout(() => setCopiedId(null), 2000); } };  const filteredItems = useMemo(() => { return items.filter((item) => { if (item.space !== activeSpace) return false;  if (searchQuery.trim()) { const q = searchQuery.toLowerCase(); 
                                                                                                                                                                                                                                                                                                     const hay = `${item.title || ''} ${item.creator || ''} ${item.note || ''} ${item.recommendedBy || ''} ${item.course || ''}`.toLowerCase();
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
                  className={`px-3.5 py-1
