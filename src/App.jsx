import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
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
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Calendar,
  CalendarPlus,
  CalendarDays,
  List,
  MapPin,
  User,
  Upload,
  Download,
  Video,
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

const CATEGORY_BADGE_STYLES = {
  book: 'text-[#1F6F5B] bg-[#E8F4F0] border-[#C9E4DB]',
  youtube: 'text-[#C2412D] bg-[#FDEEEB] border-[#F6D0C8]',
  spotify: 'text-[#1E7A56] bg-[#E7F6F0] border-[#C3E9D9]',
  material: 'text-[#355C7D] bg-[#EBF2F8] border-[#C8DDF0]',
};

const ACADEMIC_MONTHS = [
  { key: '2026-10', label: "אוק' 26", fullLabel: 'אוקטובר 2026', year: 2026, month: 9 },
  { key: '2026-11', label: "נוב' 26", fullLabel: 'נובמבר 2026', year: 2026, month: 10 },
  { key: '2026-12', label: "דצמ' 26", fullLabel: 'דצמבר 2026', year: 2026, month: 11 },
  { key: '2027-01', label: "ינו' 27", fullLabel: 'ינואר 2027', year: 2027, month: 0 },
  { key: '2027-02', label: "פבר' 27", fullLabel: 'פברואר 2027', year: 2027, month: 1 },
  { key: '2027-03', label: 'מרץ 27', fullLabel: 'מרץ 2027', year: 2027, month: 2 },
  { key: '2027-04', label: "אפר' 27", fullLabel: 'אפריל 2027', year: 2027, month: 3 },
  { key: '2027-05', label: 'מאי 27', fullLabel: 'מאי 2027', year: 2027, month: 4 },
  { key: '2027-06', label: 'יוני 27', fullLabel: 'יוני 2027', year: 2027, month: 5 },
  { key: '2027-07', label: 'יולי 27', fullLabel: 'יולי 2027', year: 2027, month: 6 },
];

const WEEKDAYS_HEB = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"];

const INITIAL_SCHEDULE = [
  { id: 's1', year: "שנה א'", date: '2026-10-23', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 1 מתוך 9' },
  { id: 's2', year: "שנה א'", date: '2026-10-30', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 2 מתוך 9' },
  { id: 's3', year: "שנה א'", date: '2026-11-06', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 3 מתוך 9' },
  { id: 's4', year: "שנה א'", date: '2026-11-13', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 4 מתוך 9' },
  { id: 's5', year: "שנה א'", date: '2026-11-20', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 5 מתוך 9' },
  { id: 's6', year: "שנה א'", date: '2026-11-27', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 6 מתוך 9' },
  { id: 's7', year: "שנה א'", date: '2026-12-04', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 7 מתוך 9' },
  { id: 's8', year: "שנה א'", date: '2026-12-11', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 8 מתוך 9' },
  { id: 's9', year: "שנה א'", date: '2026-12-18', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'מבוא למיינדפולנס', title: 'מבוא לפסיכותרפיה גופנית נפשית מבוססת מיינדפולנס', lecturer: "גב' טלי הלמן-מור", location: '', sessionNum: 'מפגש 9 מתוך 9' },

  { id: 'm2', year: "שנה א'", date: '2026-12-24', dayName: 'חמישי', hours: '15:30-20:30', type: 'makeup', shortLabel: 'יום השלמה', title: 'תאריך השלמה (לשריין ביומן כיום לימודים)', lecturer: '', location: 'קמפוס עיינות', note: 'יום חמישי אחה"צ' },
  { id: 's10', year: "שנה א'", date: '2026-12-25', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'המשגה גוף ונפש', title: 'המשגה גוף ונפש', lecturer: 'ד"ר נירית אברהם', location: '', sessionNum: 'מפגש 1 מתוך 8' },
  { id: 's11', year: "שנה א'", date: '2027-01-01', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'המשגה גוף ונפש', title: 'המשגה גוף ונפש', lecturer: 'ד"ר נירית אברהם', location: '', sessionNum: 'מפגש 2 מתוך 8' },
  { id: 's12', year: "שנה א'", date: '2027-01-08', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'המשגה גוף ונפש', title: 'המשגה גוף ונפש', lecturer: 'ד"ר נירית אברהם', location: '', sessionNum: 'מפגש 3 מתוך 8' },
  { id: 's13', year: "שנה א'", date: '2027-01-15', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'המשגה גוף ונפש', title: 'המשגה גוף ונפש', lecturer: 'ד"ר נירית אברהם', location: '', sessionNum: 'מפגש 4 מתוך 8' },
  { id: 's14', year: "שנה א'", date: '2027-01-22', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'המשגה גוף ונפש', title: 'המשגה גוף ונפש', lecturer: 'ד"ר נירית אברהם', location: '', sessionNum: 'מפגש 5 מתוך 8' },
  { id: 's15', year: "שנה א'", date: '2027-01-29', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'המשגה גוף ונפש', title: 'המשגה גוף ונפש', lecturer: 'ד"ר נירית אברהם', location: '', sessionNum: 'מפגש 6 מתוך 8' },
  { id: 's16', year: "שנה א'", date: '2027-02-05', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'המשגה (ספריה)', title: 'המשגה גוף ונפש', lecturer: 'ד"ר נירית אברהם', location: 'ספריה', sessionNum: 'מפגש 7 מתוך 8' },
  { id: 's17', year: "שנה א'", date: '2027-02-12', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'המשגה גוף ונפש', title: 'המשגה גוף ונפש', lecturer: 'ד"ר נירית אברהם', location: '', sessionNum: 'מפגש 8 מתוך 8' },

  { id: 'r1', year: "שנה א'", date: '2027-02-18', dayName: 'חמישי', hours: '13:30-22:00', type: 'event', shortLabel: 'רטריט קיסריה', title: 'רטריט בית ספר לפסיכותרפיה (יום 1 כולל לינה)', lecturer: 'סגל בית הספר', location: 'מרכז ימי קיסריה (שדות ים)', note: '20 ש"א במצטבר' },
  { id: 'r2', year: "שנה א'", date: '2027-02-19', dayName: 'שישי', hours: '06:00-14:00', type: 'event', shortLabel: 'רטריט קיסריה', title: 'רטריט בית ספר לפסיכותרפיה (יום 2 • ללא שיעור קורס סדיר)', lecturer: 'סגל בית הספר', location: 'מרכז ימי קיסריה (שדות ים)', isNoRegularClass: true },

  { id: 's18', year: "שנה א'", date: '2027-02-26', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 1 מתוך 16' },
  { id: 'm3', year: "שנה א'", date: '2027-03-04', dayName: 'חמישי', hours: '15:30-20:30', type: 'makeup', shortLabel: 'יום השלמה', title: 'תאריך השלמה (לשריין ביומן כיום לימודים)', lecturer: '', location: 'קמפוס עיינות', note: 'יום חמישי אחה"צ' },
  { id: 's19', year: "שנה א'", date: '2027-03-05', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 2 מתוך 16' },
  { id: 's20', year: "שנה א'", date: '2027-03-12', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 3 מתוך 16' },
  { id: 's21', year: "שנה א'", date: '2027-03-19', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 4 מתוך 16' },
  { id: 's22', year: "שנה א'", date: '2027-03-26', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 5 מתוך 16' },
  { id: 's23', year: "שנה א'", date: '2027-04-02', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 6 מתוך 16' },
  { id: 's24', year: "שנה א'", date: '2027-04-09', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 7 מתוך 16' },
  { id: 's25', year: "שנה א'", date: '2027-04-16', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 8 מתוך 16' },

  { id: 'f1', year: "שנה א'", date: '2027-04-23', dayName: 'שישי', hours: 'יום פנוי', type: 'free', shortLabel: 'אין שיעור', title: 'יום שישי ללא שיעור', lecturer: '', location: '', note: 'לא מופיע שיעור בסילבוס בתאריך זה' },
  { id: 'm4', year: "שנה א'", date: '2027-04-29', dayName: 'חמישי', hours: '15:30-20:30', type: 'makeup', shortLabel: 'יום השלמה', title: 'תאריך השלמה (לשריין ביומן כיום לימודים)', lecturer: '', location: 'קמפוס עיינות', note: 'יום חמישי אחה"צ' },
  { id: 'm5', year: "שנה א'", date: '2027-04-30', dayName: 'שישי', hours: '08:30-13:30', type: 'makeup', shortLabel: 'יום השלמה', title: 'תאריך השלמה (ללא שיעור קורס סדיר)', lecturer: '', location: 'קמפוס עיינות', note: 'לשריין ביומן כיום לימודים', isNoRegularClass: true },

  { id: 's26', year: "שנה א'", date: '2027-05-07', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 9 מתוך 16' },
  { id: 's27', year: "שנה א'", date: '2027-05-14', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 10 מתוך 16' },
  { id: 's28', year: "שנה א'", date: '2027-05-21', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 11 מתוך 16' },
  { id: 's29', year: "שנה א'", date: '2027-05-28', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 12 מתוך 16' },
  { id: 'm6', year: "שנה א'", date: '2027-06-03', dayName: 'חמישי', hours: '15:30-20:30', type: 'makeup', shortLabel: 'יום השלמה', title: 'תאריך השלמה (לשריין ביומן כיום לימודים)', lecturer: '', location: 'קמפוס עיינות', note: 'יום חמישי אחה"צ' },
  { id: 's30', year: "שנה א'", date: '2027-06-04', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 13 מתוך 16' },
  { id: 'f2', year: "שנה א'", date: '2027-06-11', dayName: 'שישי', hours: 'יום פנוי', type: 'free', shortLabel: 'אין שיעור', title: 'יום שישי ללא שיעור', lecturer: '', location: '', note: 'לא מופיע שיעור בסילבוס בתאריך זה' },
  { id: 's31', year: "שנה א'", date: '2027-06-18', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 14 מתוך 16' },
  { id: 's32', year: "שנה א'", date: '2027-06-25', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 15 מתוך 16' },
  { id: 's33', year: "שנה א'", date: '2027-07-02', dayName: 'שישי', hours: '08:30-13:30', type: 'course', shortLabel: 'התמקדות', title: 'התמקדות + התמקדות ככלי טיפולי', lecturer: 'איריס גלבוע', location: '', sessionNum: 'מפגש 16 מתוך 16' },

  { id: 'm7', year: "שנה א'", date: '2027-07-08', dayName: 'חמישי', hours: '15:30-20:30', type: 'makeup', shortLabel: 'יום השלמה', title: 'תאריך השלמה (לשריין ביומן כיום לימודים)', lecturer: '', location: 'קמפוס עיינות', note: 'יום חמישי אחה"צ' },
  { id: 'e1', year: "שנה א'", date: '2027-07-09', dayName: 'שישי', hours: '08:30-13:30', type: 'event', shortLabel: 'במת מסירה', title: 'במת מסירה', lecturer: 'סגל בית הספר והתלמידים', location: 'אולם ויצמן', note: 'אירוע סיום שנה א׳ (6 ש"א)' },
];

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function formatHebrewDate(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function openGoogleCalendar(session) {
  const parts = session.date.split('-');
  const y = parts[0];
  const m = parts[1];
  const d = parts[2];
  let startTime = '083000';
  let endTime = '133000';
  if (session.hours && session.hours.includes('-')) {
    const times = session.hours.split('-');
    startTime = times[0].trim().replace(':', '') + '00';
    endTime = times[1].trim().replace(':', '') + '00';
  }
  const description = [
    session.lecturer ? 'מרצה: ' + session.lecturer : '',
    session.sessionNum || '',
    session.zoomUrl ? 'קישור לזום: ' + session.zoomUrl : '',
    session.note || '',
  ]
    .filter(Boolean)
    .join('\n');

  const locationValue = session.zoomUrl
    ? session.zoomUrl
    : session.type === 'zoom'
    ? 'Zoom (מפגש מקוון)'
    : session.location || 'קמפוס עיינות';

  const url =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent(session.title) +
    '&dates=' + y + m + d + 'T' + startTime + '/' + y + m + d + 'T' + endTime +
    '&details=' + encodeURIComponent(description) +
    '&location=' + encodeURIComponent(locationValue) +
    '&ctz=Asia/Jerusalem';

  window.open(url, '_blank', 'noopener,noreferrer');
}

function buildIcsEventLines(session) {
  const parts = session.date.split('-');
  const y = parts[0];
  const m = parts[1];
  const d = parts[2];
  let startTime = '083000';
  let endTime = '133000';
  if (session.hours && session.hours.includes('-')) {
    const times = session.hours.split('-');
    startTime = times[0].trim().replace(':', '') + '00';
    endTime = times[1].trim().replace(':', '') + '00';
  }
  const description = [
    session.lecturer ? 'מרצה: ' + session.lecturer : '',
    session.sessionNum || '',
    session.zoomUrl ? 'קישור לזום: ' + session.zoomUrl : '',
    session.note || '',
  ]
    .filter(Boolean)
    .join(' | ');

  const locationValue = session.zoomUrl
    ? session.zoomUrl
    : session.type === 'zoom'
    ? 'Zoom (מפגש מקוון)'
    : session.location || 'קמפוס עיינות';

  return [
    'BEGIN:VEVENT',
    'UID:' + session.id + '@ayanot2026',
    'DTSTAMP:' + y + m + d + 'T080000Z',
    'DTSTART:' + y + m + d + 'T' + startTime,
    'DTEND:' + y + m + d + 'T' + endTime,
    'SUMMARY:' + session.title,
    'LOCATION:' + locationValue,
    'DESCRIPTION:' + description,
    'END:VEVENT',
  ];
}

function downloadFullSyllabusICS(sessions) {
  const validSessions = sessions.filter((s) => s.type !== 'free');
  const events = validSessions.flatMap((session) => buildIcsEventLines(session));
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ayanot 2026//Full Syllabus//HE',
    ...events,
    'END:VCALENDAR',
  ];
  const icsContent = lines.join('\r\n');
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'ayanot-2026-syllabus.ics');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function buildMonthDaysGrid(year, monthIndex) {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const startDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    cells.push({
      day,
      isoDate: year + '-' + mm + '-' + dd,
      dayOfWeek: new Date(year, monthIndex, day).getDay(),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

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

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const [cloudScheduleMap, setCloudScheduleMap] = useState({});
  const [scheduleYear, setScheduleYear] = useState("שנה א'");
  const [scheduleViewMode, setScheduleViewMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'list' : 'calendar'
  );
  const [calendarMonthIdx, setCalendarMonthIdx] = useState(() => {
    const currentMonthKey = getTodayIsoDate().slice(0, 7);
    const foundIdx = ACADEMIC_MONTHS.findIndex((m) => m.key === currentMonthKey);
    return foundIdx >= 0 ? foundIdx : 0;
  });
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => {
    const today = getTodayIsoDate();
    const upcoming = INITIAL_SCHEDULE.find((s) => s.date >= today && s.type !== 'free');
    return upcoming ? upcoming.date : '2026-10-23';
  });
  const [scheduleFilter, setScheduleFilter] = useState('all');
  const [scheduleSearch, setScheduleSearch] = useState('');
  const [downloadedId, setDownloadedId] = useState(null);
  const [savingSchedule, setSavingSchedule] = useState(false);

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduleModalTab, setScheduleModalTab] = useState('single');
  const [editingSession, setEditingSession] = useState(null);
  const [sDate, setSDate] = useState('2027-01-01');
  const [sDayName, setSDayName] = useState('שישי');
  const [sHours, setSHours] = useState('08:30-13:30');
  const [sType, setSType] = useState('course');
  const [sTitle, setSTitle] = useState('');
  const [sLecturer, setSLecturer] = useState('');
  const [sLocation, setSLocation] = useState('');
  const [sZoomUrl, setSZoomUrl] = useState('');
  const [sNote, setSNote] = useState('');
  const [bulkImportText, setBulkImportText] = useState('');

  // קריאת תכנים (ספרייה ומתכונים) מ-Firestore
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

  // קריאת לוח המפגשים (כולל מפגשי זום ועריכות) בזמן אמת מ-Firestore
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'ayanot_schedule'),
      (snapshot) => {
        const nextMap = {};
        snapshot.docs.forEach((docSnap) => {
          nextMap[docSnap.id] = { id: docSnap.id, ...docSnap.data() };
        });
        setCloudScheduleMap(nextMap);
      },
      (error) => {
        console.error('Firestore schedule error:', error);
      }
    );
    return () => unsubscribe();
  }, []);

  // מיזוג הסילבוס הבסיסי עם כל העדכונים ואירועי הזום שנשמרו בענן
  const scheduleItems = useMemo(() => {
    const merged = {};
    INITIAL_SCHEDULE.forEach((item) => {
      merged[item.id] = item;
    });
    Object.values(cloudScheduleMap).forEach((item) => {
      merged[item.id] = item;
    });
    return Object.values(merged);
  }, [cloudScheduleMap]);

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
    if (activeSpace === 'schedule') {
      openAddSessionModal();
      return;
    }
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
        ? '*המתכונים שלנו:* ' +
          item.title +
          '\n' +
          (item.note ? item.note + '\n' : '') +
          'לצפייה במתכון המלא באתר המחזור: ' +
          window.location.href
        : '*המלצה מקמפוס עיינות (' +
          item.course +
          '):*\n*' +
          item.title +
          '*' +
          (item.creator ? ' - ' + item.creator : '') +
          '\n' +
          (item.note ? item.note + '\n' : '') +
          (item.url ? item.url : window.location.href);

    if (navigator.share) {
      navigator.share({ title: item.title, text }).catch(() => {});
    } else {
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const eventsByDate = useMemo(() => {
    const map = {};
    scheduleItems
      .filter((item) => item.year === scheduleYear)
      .forEach((item) => {
        if (!map[item.date]) map[item.date] = [];
        map[item.date].push(item);
      });
    return map;
  }, [scheduleItems, scheduleYear]);

  const nextUpcomingSession = useMemo(() => {
    const sorted = [...scheduleItems]
      .filter((item) => item.year === scheduleYear && item.date >= todayIso && item.type !== 'free')
      .sort((a, b) => a.date.localeCompare(b.date));
    return sorted[0] || null;
  }, [scheduleItems, scheduleYear, todayIso]);

  const currentMonthObj = ACADEMIC_MONTHS[calendarMonthIdx] || ACADEMIC_MONTHS[0];
  const monthGridCells = useMemo(
    () => buildMonthDaysGrid(currentMonthObj.year, currentMonthObj.month),
    [currentMonthObj]
  );

  const selectedDayEvents = useMemo(() => {
    return eventsByDate[selectedCalendarDate] || [];
  }, [eventsByDate, selectedCalendarDate]);

  const listScheduleItems = useMemo(() => {
    return scheduleItems
      .filter((item) => {
        if (item.year !== scheduleYear) return false;
        if (scheduleFilter === 'course' && item.type !== 'course') return false;
        if (scheduleFilter === 'zoom' && item.type !== 'zoom') return false;
        if (scheduleFilter === 'free' && !(item.type === 'free' || item.isNoRegularClass)) return false;
        if (scheduleFilter === 'makeup' && item.type !== 'makeup') return false;
        if (scheduleFilter === 'event' && item.type !== 'event') return false;

        if (scheduleSearch.trim()) {
          const q = scheduleSearch.toLowerCase();
          const hay = (
            item.title +
            ' ' +
            (item.lecturer || '') +
            ' ' +
            (item.location || '') +
            ' ' +
            (item.note || '') +
            ' ' +
            formatHebrewDate(item.date) +
            ' ' +
            item.dayName
          ).toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [scheduleItems, scheduleYear, scheduleFilter, scheduleSearch]);

  const handleSelectMonth = (idx) => {
    setCalendarMonthIdx(idx);
    const mObj = ACADEMIC_MONTHS[idx];
    const prefix = mObj.key;
    const firstEventInMonth = scheduleItems
      .filter((i) => i.year === scheduleYear && i.date.startsWith(prefix))
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    if (firstEventInMonth) {
      setSelectedCalendarDate(firstEventInMonth.date);
    } else {
      setSelectedCalendarDate(prefix + '-01');
    }
  };

  const openAddSessionModal = () => {
    setEditingSession(null);
    setScheduleModalTab('single');
    setSDate(selectedCalendarDate || '2027-03-12');
    setSDayName('שישי');
    setSHours('08:30-13:30');
    setSType('course');
    setSTitle('');
    setSLecturer('');
    setSLocation('');
    setSZoomUrl('');
    setSNote('');
    setBulkImportText('');
    setIsScheduleModalOpen(true);
  };

  const openEditSessionModal = (session) => {
    setEditingSession(session);
    setScheduleModalTab('single');
    setSDate(session.date);
    setSDayName(session.dayName);
    setSHours(session.hours);
    setSType(session.type);
    setSTitle(session.title);
    setSLecturer(session.lecturer || '');
    setSLocation(session.location || '');
    setSZoomUrl(session.zoomUrl || '');
    setSNote(session.note || '');
    setIsScheduleModalOpen(true);
  };

  const handleSaveSingleSession = async (e) => {
    e.preventDefault();
    if (!sTitle.trim() || !sDate) return;
    setSavingSchedule(true);

    const finalLocation =
      sType === 'zoom' ? sLocation.trim() || 'Zoom (מקוון)' : sLocation.trim();
    const docId = editingSession ? editingSession.id : 'custom-' + Date.now();
    const payload = {
      id: docId,
      year: scheduleYear,
      date: sDate,
      dayName: sDayName,
      hours: sHours,
      type: sType,
      shortLabel: sTitle.trim().slice(0, 18),
      title: sTitle.trim(),
      lecturer: sLecturer.trim(),
      location: finalLocation,
      zoomUrl: sZoomUrl.trim(),
      note: sNote.trim(),
      sessionNum: editingSession && editingSession.sessionNum ? editingSession.sessionNum : '',
    };

    try {
      await setDoc(doc(db, 'ayanot_schedule', docId), payload);
      setSelectedCalendarDate(sDate);
      setIsScheduleModalOpen(false);
    } catch (err) {
      console.error('Error saving session:', err);
      alert('שגיאה בשמירת המפגש בענן. ודאי שעדכנת את ה-Rules ב-Firebase Console עבור ayanot_schedule.');
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    const lines = bulkImportText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    setSavingSchedule(true);

    try {
      const promises = lines.map((line, idx) => {
        const parts = line.split('|').map((p) => p.trim());
        let isoDate = '2027-09-01';
        if (parts[0] && parts[0].includes('/')) {
          const dateParts = parts[0].split('/');
          if (dateParts[0] && dateParts[1] && dateParts[2]) {
            isoDate =
              dateParts[2].padStart(4, '20') +
              '-' +
              dateParts[1].padStart(2, '0') +
              '-' +
              dateParts[0].padStart(2, '0');
          }
        }
        const titleText = parts[3] || 'שיעור קורס';
        const locText = parts[5] || '';
        const isZoomLine =
          locText.toLowerCase().includes('zoom') ||
          locText.includes('זום') ||
          titleText.includes('זום');
        const docId = 'bulk-' + Date.now() + '-' + idx;
        const payload = {
          id: docId,
          year: scheduleYear,
          date: isoDate,
          dayName: parts[1] || 'שישי',
          hours: parts[2] || '08:30-13:30',
          type: isZoomLine ? 'zoom' : 'course',
          shortLabel: titleText.slice(0, 18),
          title: titleText,
          lecturer: parts[4] || '',
          location: isZoomLine ? locText || 'Zoom (מקוון)' : locText,
          zoomUrl: parts[6] || '',
          note: '',
          sessionNum: '',
        };
        return setDoc(doc(db, 'ayanot_schedule', docId), payload);
      });
      await Promise.all(promises);
      setIsScheduleModalOpen(false);
    } catch (err) {
      console.error('Error bulk importing sessions:', err);
      alert('שגיאה בייבוא המפגשים לענן. ודאי שעדכנת את ה-Rules ב-Firebase Console עבור ayanot_schedule.');
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleDownloadICS = (session) => {
    openGoogleCalendar(session);
    setDownloadedId(session.id);
    setTimeout(() => setDownloadedId(null), 2000);
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (item.space !== activeSpace) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = (
          (item.title || '') +
          ' ' +
          (item.creator || '') +
          ' ' +
          (item.note || '') +
          ' ' +
          (item.recommendedBy || '') +
          ' ' +
          (item.course || '')
        ).toLowerCase();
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

  const isKitchen = activeSpace === 'kitchen';
  const isSchedule = activeSpace === 'schedule';

  const rootBgClass = isKitchen
    ? 'bg-gradient-to-b from-[#FFF7EE] via-[#FCF8F3] to-[#F7ECE0]'
    : isSchedule
    ? 'bg-gradient-to-b from-[#EEF3F8] via-[#F7F9FC] to-[#EBF1F6]'
    : 'bg-gradient-to-b from-[#EEF7F4] via-[#F7FAF9] to-[#ECF4F1]';

  const topBarClass = isKitchen
    ? 'bg-[#C85A28]'
    : isSchedule
    ? 'bg-[#355C7D]'
    : 'bg-[#1F6F5B]';

  return (
    <div
      className={
        'min-h-screen w-full overflow-x-hidden text-[#232A26] pb-28 md:pb-14 transition-colors duration-300 ' +
        rootBgClass
      }
    >
      <header className="bg-white/95 backdrop-blur-md border-b border-[#E2E8E5] sticky top-0 z-30 shadow-[0_2px_12px_rgba(35,42,38,0.04)]">
        <div className={'h-1.5 w-full transition-colors duration-300 ' + topBarClass} />
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={
                'w-10 h-10 sm:w-11 sm:h-11 rounded-2xl text-white flex items-center justify-center shadow-sm shrink-0 transition-colors duration-300 ' +
                topBarClass
              }
            >
              {isKitchen ? (
                <Utensils className="w-5 h-5" />
              ) : isSchedule ? (
                <Calendar className="w-5 h-5" />
              ) : (
                <GraduationCap className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg md:text-xl font-bold text-[#232A26] leading-tight break-words">
                המרחב המשותף • קמפוס עיינות • מחזור 2026
              </h1>
              <p className="text-[11px] sm:text-xs text-[#5E6A64] mt-0.5">
                פסיכותרפיה גופנית נפשית מבוססת מיינדפולנס
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center bg-[#F1F4F3] p-1 rounded-2xl border border-[#DCE4E0] shrink-0">
            <button
              onClick={() => setActiveSpace('library')}
              className={
                'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ' +
                (activeSpace === 'library'
                  ? 'bg-white text-[#1F6F5B] shadow-sm'
                  : 'text-[#5E6A64] hover:text-[#232A26]')
              }
            >
              <BookOpen className="w-4 h-4" />
              ספריית הלימוד
            </button>
            <button
              onClick={() => setActiveSpace('schedule')}
              className={
                'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ' +
                (activeSpace === 'schedule'
                  ? 'bg-white text-[#355C7D] shadow-sm'
                  : 'text-[#5E6A64] hover:text-[#232A26]')
              }
            >
              <Calendar className="w-4 h-4" />
              לוח מפגשים
            </button>
            <button
              onClick={() => setActiveSpace('kitchen')}
              className={
                'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ' +
                (activeSpace === 'kitchen'
                  ? 'bg-white text-[#C85A28] shadow-sm'
                  : 'text-[#5E6A64] hover:text-[#232A26]')
              }
            >
              <Utensils className="w-4 h-4" />
              המתכונים שלנו
            </button>
          </div>

          <button
            onClick={openAddModal}
            className={
              'hidden md:flex items-center gap-2 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all shrink-0 ' +
              (isKitchen
                ? 'bg-[#C85A28] hover:bg-[#AE4B1E]'
                : isSchedule
                ? 'bg-[#355C7D] hover:bg-[#2A4964]'
                : 'bg-[#1F6F5B] hover:bg-[#185949]')
            }
          >
            <Plus className="w-4 h-4" />
            {activeSpace === 'schedule'
              ? 'הוספה / ייבוא סילבוס'
              : activeSpace === 'library'
              ? 'הוספת תוכן / המלצה'
              : 'הוספת מתכון'}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3.5 sm:px-4 pt-5 sm:pt-6">
        {activeSpace === 'schedule' ? (
          <div className="space-y-5">
            {nextUpcomingSession && (
              <section className="bg-gradient-to-l from-[#355C7D] to-[#274661] text-white rounded-3xl p-4 sm:p-5 shadow-[0_10px_26px_rgba(53,92,125,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold bg-white/15 px-2.5 py-0.5 rounded-full">
                      המפגש הקרוב ביומן
                    </span>
                    {nextUpcomingSession.type === 'zoom' && (
                      <span className="text-[11px] font-bold bg-sky-500/30 border border-sky-300/40 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                        <Video className="w-3 h-3" />
                        מפגש זום
                      </span>
                    )}
                    <span className="text-xs font-semibold text-white/90">
                      יום {nextUpcomingSession.dayName} • {formatHebrewDate(nextUpcomingSession.date)} ({nextUpcomingSession.hours})
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold leading-snug break-words">
                    {nextUpcomingSession.title}
                  </h2>
                  <div className="flex items-center gap-3 text-xs text-white/85 flex-wrap">
                    {nextUpcomingSession.lecturer && (
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        {nextUpcomingSession.lecturer}
                      </span>
                    )}
                    {nextUpcomingSession.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {nextUpcomingSession.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {nextUpcomingSession.zoomUrl && (
                    <a
                      href={nextUpcomingSession.zoomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-2xs transition-colors"
                    >
                      <Video className="w-4 h-4" />
                      כניסה לזום
                    </a>
                  )}
                  <button
                    onClick={() => handleDownloadICS(nextUpcomingSession)}
                    className="inline-flex items-center gap-1.5 bg-white text-[#274661] hover:bg-slate-100 px-3.5 py-2 rounded-xl text-xs font-bold shadow-2xs transition-colors"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    הוסף ליומן גוגל
                  </button>
                  <button
                    onClick={() => downloadFullSyllabusICS(scheduleItems.filter((i) => i.year === scheduleYear))}
                    className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors"
                    title="הורדת קובץ ICS עם כל תאריכי השנה"
                  >
                    <Download className="w-4 h-4" />
                    כל השנה
                  </button>
                </div>
              </section>
            )}

            <section className="bg-white/95 rounded-3xl border border-[#D4DFEA] p-3.5 sm:p-4 shadow-[0_4px_20px_rgba(35,42,38,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                <span className="text-xs font-semibold text-[#5E6A64] shrink-0">שנה:</span>
                {Object.keys(YEARS_AND_COURSES).map((yr) => (
                  <button
                    key={yr}
                    onClick={() => setScheduleYear(yr)}
                    className={
                      'px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ' +
                      (scheduleYear === yr
                        ? 'bg-[#355C7D] text-white shadow-2xs'
                        : 'bg-[#EEF3F8] text-[#3B4D5E] hover:bg-[#E0E9F2]')
                    }
                  >
                    {yr}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2">
                <div className="inline-flex items-center bg-[#EEF3F8] p-1 rounded-xl border border-[#D4DFEA]">
                  <button
                    onClick={() => setScheduleViewMode('list')}
                    className={
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ' +
                      (scheduleViewMode === 'list'
                        ? 'bg-white text-[#355C7D] shadow-2xs'
                        : 'text-[#5E6A64] hover:text-[#232A26]')
                    }
                  >
                    <List className="w-3.5 h-3.5" />
                    רשימה
                  </button>
                  <button
                    onClick={() => setScheduleViewMode('calendar')}
                    className={
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ' +
                      (scheduleViewMode === 'calendar'
                        ? 'bg-white text-[#355C7D] shadow-2xs'
                        : 'text-[#5E6A64] hover:text-[#232A26]')
                    }
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    לוח שנה
                  </button>
                </div>

                <button
                  onClick={openAddSessionModal}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#355C7D] bg-[#EEF3F8] hover:bg-[#DFE8F1] px-3 py-2 rounded-xl transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  ייבוא / עריכה
                </button>
              </div>
            </section>

            {scheduleViewMode === 'calendar' ? (
              <div className="space-y-4">
                <section className="bg-white rounded-3xl border border-[#D4DFEA] p-4 sm:p-5 shadow-[0_4px_18px_rgba(35,42,38,0.05)]">
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#355C7D]" />
                      <h4 className="text-sm sm:text-base font-bold text-[#232A26]">
                        פירוט לתאריך {formatHebrewDate(selectedCalendarDate)}
                      </h4>
                    </div>
                    <button
                      onClick={openAddSessionModal}
                      className="text-xs font-bold text-[#355C7D] hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      הוספת אירוע לתאריך זה
                    </button>
                  </div>

                  {selectedDayEvents.length === 0 ? (
                    <div className="bg-[#F8FAFC] rounded-2xl p-4 text-xs sm:text-sm text-[#5E6A64] flex items-center justify-between gap-2 flex-wrap">
                      <span>אין מפגש או אירוע רשום בתאריך זה.</span>
                      <span className="text-[11px] text-[#7C8882]">
                        הסילבוס מוגדר &ldquo;לא סופי&rdquo; ועשוי להתעדכן
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedDayEvents.map((ev) => {
                        const isFree = ev.type === 'free';
                        const isMakeup = ev.type === 'makeup';
                        const isEvent = ev.type === 'event';
                        const isZoom = ev.type === 'zoom';
                        const isPast = ev.date < todayIso;
                        const cardStyle = isFree
                          ? 'bg-slate-50 border-slate-200 border-r-slate-400'
                          : isZoom
                          ? 'bg-sky-50/75 border-sky-200 border-r-sky-600'
                          : isMakeup
                          ? 'bg-amber-50/70 border-amber-200 border-r-amber-500'
                          : isEvent
                          ? 'bg-indigo-50/60 border-indigo-200 border-r-indigo-600'
                          : 'bg-[#F4FAF7] border-[#CBE3DA] border-r-[#1F6F5B]';
                        const pillStyle = isFree
                          ? 'bg-slate-200 text-slate-800'
                          : isZoom
                          ? 'bg-sky-100 text-sky-900'
                          : isMakeup
                          ? 'bg-amber-100 text-amber-900'
                          : isEvent
                          ? 'bg-indigo-100 text-indigo-900'
                          : 'bg-[#DFF1EB] text-[#175747]';
                        return (
                          <div
                            key={ev.id}
                            className={
                              'rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-r-4 ' +
                              cardStyle
                            }
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={
                                    'text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ' +
                                    pillStyle
                                  }
                                >
                                  {isZoom && <Video className="w-3 h-3" />}
                                  {isFree
                                    ? 'שישי פנוי (אין שיעור)'
                                    : isZoom
                                    ? 'מפגש זום'
                                    : isMakeup
                                    ? 'תאריך השלמה'
                                    : isEvent
                                    ? 'אירוע בית ספרי'
                                    : ev.sessionNum || 'שיעור קורס'}
                                </span>
                                {isPast && (
                                  <span className="text-[11px] font-semibold bg-slate-200/80 text-slate-600 px-2 py-0.5 rounded-full">
                                    התקיים
                                  </span>
                                )}
                                <span className="text-xs font-medium text-[#4F5D57] inline-flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  יום {ev.dayName} • {ev.hours}
                                </span>
                              </div>

                              <h5 className="text-base font-bold text-[#232A26] break-words">
                                {ev.title}
                              </h5>

                              <div className="flex items-center gap-3 text-xs text-[#5E6A64] flex-wrap">
                                {ev.lecturer && (
                                  <span className="inline-flex items-center gap-1">
                                    <User className="w-3.5 h-3.5 text-[#1F6F5B]" />
                                    {ev.lecturer}
                                  </span>
                                )}
                                {ev.location && (
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#1F6F5B] bg-white px-2 py-0.5 rounded-md border border-[#D4E6DF]">
                                    <MapPin className="w-3.5 h-3.5" />
                                    {ev.location}
                                  </span>
                                )}
                                {ev.note && <span>{ev.note}</span>}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 flex-wrap">
                              {ev.zoomUrl && (
                                <a
                                  href={ev.zoomUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 px-3.5 py-2 rounded-xl"
                                >
                                  <Video className="w-3.5 h-3.5" />
                                  כניסה לזום
                                </a>
                              )}
                              <button
                                onClick={() => openEditSessionModal(ev)}
                                className="p-2 text-[#5E6A64] hover:text-[#355C7D] bg-white rounded-xl border border-[#DCE4E0]"
                                title="עריכת מפגש"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              {!isFree && (
                                <button
                                  onClick={() => handleDownloadICS(ev)}
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#355C7D] hover:bg-[#2A4964] px-3.5 py-2 rounded-xl"
                                >
                                  <CalendarPlus className="w-3.5 h-3.5" />
                                  {downloadedId === ev.id ? 'נפתח ביומן גוגל' : 'הוסף ליומן'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="bg-white rounded-3xl border border-[#D4DFEA] p-3.5 sm:p-5 shadow-[0_6px_24px_rgba(53,92,125,0.06)]">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <button
                      onClick={() => setCalendarMonthIdx((prev) => Math.max(0, prev - 1))}
                      disabled={calendarMonthIdx === 0}
                      className="p-2 rounded-xl border border-[#DCE5EE] text-[#355C7D] hover:bg-[#F2F6FA] disabled:opacity-35 transition-colors"
                      aria-label="חודש קודם"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>

                    <div className="text-center">
                      <h3 className="text-lg sm:text-xl font-bold text-[#232A26]">
                        {currentMonthObj.fullLabel}
                      </h3>
                      <p className="text-[11px] text-[#5E6A64]">
                        לחצי על תאריך לעדכון הפירוט למעלה
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setCalendarMonthIdx((prev) => Math.min(ACADEMIC_MONTHS.length - 1, prev + 1))
                      }
                      disabled={calendarMonthIdx === ACADEMIC_MONTHS.length - 1}
                      className="p-2 rounded-xl border border-[#DCE5EE] text-[#355C7D] hover:bg-[#F2F6FA] disabled:opacity-35 transition-colors"
                      aria-label="חודש הבא"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-3 border-b border-[#EDF2F7] no-scrollbar">
                    {ACADEMIC_MONTHS.map((m, idx) => (
                      <button
                        key={m.key}
                        onClick={() => handleSelectMonth(idx)}
                        className={
                          'px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 transition-all ' +
                          (calendarMonthIdx === idx
                            ? 'bg-[#355C7D] text-white shadow-2xs'
                            : 'bg-[#F4F7FA] text-[#526373] hover:bg-[#E6EEF5]')
                        }
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4 flex-wrap text-[11px] text-[#4F5D57] mb-3 px-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#1F6F5B]" />
                      שיעור קורס
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                      מפגש זום
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                      רטריט / במת מסירה
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      תאריך השלמה
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full border border-dashed border-slate-400 bg-slate-100" />
                      שישי ללא שיעור
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center mb-1.5">
                    {WEEKDAYS_HEB.map((dayLabel, idx) => (
                      <div
                        key={dayLabel}
                        className={
                          'text-xs font-bold py-1.5 rounded-lg ' +
                          (idx === 5
                            ? 'bg-[#E8F4F0] text-[#1F6F5B]'
                            : 'text-[#5E6A64] bg-[#F7F9FB]')
                        }
                      >
                        {dayLabel}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                    {monthGridCells.map((cell, idx) => {
                      if (!cell) {
                        return (
                          <div
                            key={'empty-' + idx}
                            className="min-h-[68px] sm:min-h-[86px] rounded-xl bg-[#FAFBFD]/60"
                          />
                        );
                      }

                      const dayEvents = eventsByDate[cell.isoDate] || [];
                      const isSelected = selectedCalendarDate === cell.isoDate;
                      const isToday = cell.isoDate === todayIso;
                      const primaryEvent = dayEvents[0];
                      const isFriday = cell.dayOfWeek === 5;

                      let cellBg = 'bg-white border-[#E6ECF2] hover:border-[#B6C8D9]';
                      if (primaryEvent) {
                        if (primaryEvent.type === 'course') {
                          cellBg = 'bg-[#EDF7F3] border-[#B8DDD0] hover:border-[#1F6F5B]';
                        } else if (primaryEvent.type === 'zoom') {
                          cellBg = 'bg-sky-50/90 border-sky-200 hover:border-sky-500';
                        } else if (primaryEvent.type === 'event') {
                          cellBg = 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500';
                        } else if (primaryEvent.type === 'makeup') {
                          cellBg = 'bg-amber-50/90 border-amber-200 hover:border-amber-500';
                        } else if (primaryEvent.type === 'free') {
                          cellBg = 'bg-slate-50 border-dashed border-slate-300 hover:border-slate-500';
                        }
                      } else if (isFriday) {
                        cellBg = 'bg-[#FAFCFB] border-[#E6ECF2]';
                      }

                      let badgeClass = 'bg-slate-200 text-slate-700';
                      if (primaryEvent) {
                        if (primaryEvent.type === 'course') badgeClass = 'bg-[#1F6F5B] text-white';
                        else if (primaryEvent.type === 'zoom') badgeClass = 'bg-sky-600 text-white';
                        else if (primaryEvent.type === 'event') badgeClass = 'bg-indigo-600 text-white';
                        else if (primaryEvent.type === 'makeup') badgeClass = 'bg-amber-500 text-white';
                      }

                      return (
                        <button
                          key={cell.isoDate}
                          type="button"
                          onClick={() => setSelectedCalendarDate(cell.isoDate)}
                          className={
                            'min-h-[68px] sm:min-h-[86px] p-1.5 sm:p-2 rounded-xl border text-right flex flex-col justify-between transition-all relative ' +
                            cellBg +
                            (isSelected ? ' ring-2 ring-[#355C7D] ring-offset-1 shadow-xs' : '')
                          }
                        >
                          <div className="flex items-center justify-between w-full">
                            <span
                              className={
                                'text-xs sm:text-sm font-bold leading-none ' +
                                (isToday
                                  ? 'bg-[#355C7D] text-white w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[11px]'
                                  : isFriday
                                  ? 'text-[#1F6F5B]'
                                  : 'text-[#2E3833]')
                              }
                            >
                              {cell.day}
                            </span>
                            {dayEvents.length > 1 && (
                              <span className="text-[10px] font-bold bg-[#355C7D] text-white px-1.5 rounded-full">
                                +{dayEvents.length - 1}
                              </span>
                            )}
                          </div>

                          {primaryEvent && (
                            <div className="w-full mt-1">
                              <div
                                className={
                                  'text-[9px] sm:text-[11px] font-bold leading-tight px-1 sm:px-1.5 py-0.5 rounded-md truncate ' +
                                  badgeClass
                                }
                              >
                                {primaryEvent.shortLabel || primaryEvent.title}
                              </div>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            ) : (
              <div className="space-y-4">
                <section className="bg-white/95 rounded-3xl border border-[#D4DFEA] p-3.5 sm:p-4 space-y-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#7C8882] absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={scheduleSearch}
                      onChange={(e) => setScheduleSearch(e.target.value)}
                      placeholder="חיפוש לפי קורס, מרצה, תאריך (למשל 23/04), או מיקום..."
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-2xl pr-10 pl-4 py-2 text-sm focus:outline-none focus:border-[#355C7D]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all', label: 'הכל' },
                      { id: 'course', label: 'שיעורי קורס' },
                      { id: 'zoom', label: 'מפגשי זום' },
                      { id: 'free', label: 'ימי שישי ללא שיעור' },
                      { id: 'makeup', label: 'תאריכי השלמה' },
                      { id: 'event', label: 'רטריט ובמת מסירה' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setScheduleFilter(f.id)}
                        className={
                          'px-3 py-1.5 rounded-xl text-xs font-semibold ' +
                          (scheduleFilter === f.id
                            ? 'bg-[#355C7D] text-white'
                            : 'bg-[#F4F7FA] text-[#4F5D57] hover:bg-[#E7EEF5]')
                        }
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </section>

                <div className="space-y-2.5">
                  {listScheduleItems.map((session) => {
                    const isFree = session.type === 'free';
                    const isMakeup = session.type === 'makeup';
                    const isEvent = session.type === 'event';
                    const isZoom = session.type === 'zoom';
                    const isPast = session.date < todayIso;

                    const cardStyle = isPast
                      ? 'bg-slate-100/85 border-slate-200/90 border-r-slate-300 opacity-75'
                      : isFree
                      ? 'bg-slate-50 border-slate-200 border-r-slate-400'
                      : isZoom
                      ? 'bg-sky-50/70 border-sky-200 border-r-sky-600'
                      : isMakeup
                      ? 'bg-amber-50/60 border-amber-200 border-r-amber-500'
                      : isEvent
                      ? 'bg-indigo-50/50 border-indigo-200 border-r-indigo-600'
                      : 'bg-white border-[#DCE7E2] border-r-[#1F6F5B]';

                    return (
                      <article
                        key={session.id}
                        className={
                          'min-w-0 rounded-2xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-r-4 transition-colors ' +
                          cardStyle
                        }
                      >
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                          <div
                            className={
                              'w-24 shrink-0 rounded-xl px-2 py-1.5 text-center border ' +
                              (isPast
                                ? 'bg-slate-200/70 border-slate-300/70'
                                : 'bg-white border-[#DCE4E0]')
                            }
                          >
                            <div
                              className={
                                'text-xs font-bold ' +
                                (isPast ? 'text-slate-500' : 'text-[#232A26]')
                              }
                            >
                              {formatHebrewDate(session.date)}
                            </div>
                            <div
                              className={
                                'text-[11px] ' +
                                (isPast ? 'text-slate-400' : 'text-[#5E6A64]')
                              }
                            >
                              יום {session.dayName}
                            </div>
                          </div>

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {isPast && (
                                <span className="text-[11px] font-bold text-slate-600 bg-slate-200 px-2 py-0.5 rounded-full">
                                  התקיים
                                </span>
                              )}
                              {isZoom && (
                                <span
                                  className={
                                    'text-[11px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ' +
                                    (isPast
                                      ? 'bg-slate-200/80 text-slate-500'
                                      : 'bg-sky-100 text-sky-900')
                                  }
                                >
                                  <Video className="w-3 h-3" />
                                  מפגש זום
                                </span>
                              )}
                              <span
                                className={
                                  'text-[11px] ' +
                                  (isPast ? 'text-slate-400' : 'text-[#5E6A64]')
                                }
                              >
                                {session.hours}
                              </span>
                              {session.sessionNum && (
                                <span
                                  className={
                                    'text-[11px] font-semibold px-2 py-0.5 rounded-full ' +
                                    (isPast
                                      ? 'bg-slate-200/80 text-slate-500'
                                      : 'text-[#1F6F5B] bg-[#E8F4F0]')
                                  }
                                >
                                  {session.sessionNum}
                                </span>
                              )}
                            </div>
                            <h4
                              className={
                                'text-sm sm:text-base font-bold break-words ' +
                                (isPast ? 'text-slate-500' : 'text-[#232A26]')
                              }
                            >
                              {session.title}
                            </h4>
                            <div
                              className={
                                'text-xs flex items-center gap-2 flex-wrap ' +
                                (isPast ? 'text-slate-400' : 'text-[#5E6A64]')
                              }
                            >
                              {session.lecturer && <span>{session.lecturer}</span>}
                              {session.location && (
                                <span
                                  className={
                                    'font-semibold ' +
                                    (isPast ? 'text-slate-500' : 'text-[#1F6F5B]')
                                  }
                                >
                                  • {session.location}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {!isFree && !isPast && (
                          <div className="self-end sm:self-center flex items-center gap-1.5 shrink-0">
                            {session.zoomUrl && (
                              <a
                                href={session.zoomUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 px-3 py-1.5 rounded-xl shrink-0"
                              >
                                <Video className="w-3.5 h-3.5" />
                                לזום
                              </a>
                            )}
                            <button
                              onClick={() => handleDownloadICS(session)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#355C7D] bg-[#EEF3F8] hover:bg-[#DFE8F1] px-3 py-1.5 rounded-xl shrink-0"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" />
                              ליומן
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {dbError && (
              <div className="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>{dbError}</div>
              </div>
            )}

            <section
              className={
                'bg-white/95 rounded-3xl border p-3.5 sm:p-5 mb-6 shadow-[0_4px_20px_rgba(35,42,38,0.04)] space-y-3.5 sm:space-y-4 transition-colors ' +
                (isKitchen ? 'border-[#EED9C8]' : 'border-[#D7E6E0]')
              }
            >
              <div className="relative">
                <Search className="w-4 h-4 text-[#7C8882] absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeSpace === 'library'
                      ? 'חיפוש ספר, הרצאה, שיר, חומר לימוד או שם ממליץ/ה...'
                      : 'חיפוש מתכון, מצרך או שם ממליץ/ה...'
                  }
                  className={
                    'w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-2xl pr-10 pl-4 py-2.5 text-sm transition-colors focus:outline-none focus:bg-white ' +
                    (isKitchen ? 'focus:border-[#C85A28]' : 'focus:border-[#1F6F5B]')
                  }
                />
              </div>

              {activeSpace === 'library' ? (
                <>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pb-1">
                    <span className="text-xs font-semibold text-[#5E6A64] shrink-0">שנה:</span>
                    {Object.keys(YEARS_AND_COURSES).map((year) => (
                      <button
                        key={year}
                        onClick={() => handleYearChange(year)}
                        className={
                          'px-3 py-1.5 sm:px-3.5 rounded-xl text-xs font-semibold transition-all ' +
                          (selectedYear === year
                            ? 'bg-[#1F6F5B] text-white shadow-2xs'
                            : 'bg-[#EEF4F1] text-[#3E4C46] hover:bg-[#DFECE6]')
                        }
                      >
                        {year}
                      </button>
                    ))}
                    <button
                      onClick={() => handleYearChange('all')}
                      className={
                        'px-3 py-1.5 sm:px-3.5 rounded-xl text-xs font-semibold transition-all ' +
                        (selectedYear === 'all'
                          ? 'bg-[#1F6F5B] text-white shadow-2xs'
                          : 'bg-[#EEF4F1] text-[#3E4C46] hover:bg-[#DFECE6]')
                      }
                    >
                      כל השנים
                    </button>
                  </div>

                  {selectedYear !== 'all' && (
                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 pb-1">
                      <span className="text-xs font-semibold text-[#5E6A64] shrink-0">קורס:</span>
                      {YEARS_AND_COURSES[selectedYear].map((course) => (
                        <button
                          key={course}
                          onClick={() => setSelectedCourse(course)}
                          className={
                            'w-full sm:w-auto text-right sm:text-center px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold transition-all break-words ' +
                            (selectedCourse === course
                              ? 'bg-[#DFF1EB] text-[#175747] border border-[#1F6F5B]/35 shadow-2xs'
                              : 'bg-[#F8FBFA] text-[#4F5D57] border border-[#DCE6E2] hover:bg-[#EEF5F2]')
                          }
                        >
                          {course}
                        </button>
                      ))}
                      <button
                        onClick={() => setSelectedCourse('all')}
                        className={
                          'w-full sm:w-auto text-right sm:text-center px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-medium transition-all ' +
                          (selectedCourse === 'all'
                            ? 'bg-[#DFF1EB] text-[#175747] border border-[#1F6F5B]/35'
                            : 'text-[#5E6A64] hover:text-[#232A26]')
                        }
                      >
                        כל הקורסים בשנה
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-2.5 border-t border-[#EAF0ED]">
                    {STUDY_CATEGORIES.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={
                            'flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 rounded-xl text-xs font-semibold transition-all ' +
                            (selectedCategory === cat.id
                              ? 'bg-[#1F6F5B] text-white shadow-2xs'
                              : 'text-[#4F5D57] bg-[#F5F8F7] hover:bg-[#EBF1EE]')
                          }
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pb-0.5">
                  <button
                    onClick={() => setSelectedDietTag('all')}
                    className={
                      'px-3 py-1.5 sm:px-3.5 rounded-xl text-xs font-semibold transition-all ' +
                      (selectedDietTag === 'all'
                        ? 'bg-[#C85A28] text-white shadow-2xs'
                        : 'bg-[#FBF0E6] text-[#6B4A37] hover:bg-[#F6E4D4]')
                    }
                  >
                    כל המתכונים
                  </button>
                  {DIETARY_TAGS.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSelectedDietTag(tag)}
                      className={
                        'px-3 py-1.5 sm:px-3.5 rounded-xl text-xs font-semibold transition-all ' +
                        (selectedDietTag === tag
                          ? 'bg-[#C85A28] text-white shadow-2xs'
                          : 'bg-[#FFFBF7] border border-[#EED9C8] text-[#6B4A37] hover:bg-[#FDF2E8]')
                      }
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {loading ? (
              <div className="text-center py-16 text-[#5E6A64] text-sm">טוען נתונים מהענן...</div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-[#CFDAD5] p-8 sm:p-10 text-center max-w-lg mx-auto my-8 shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF5F2] text-[#1F6F5B] flex items-center justify-center mx-auto mb-3">
                  {activeSpace === 'library' ? (
                    <BookOpen className="w-6 h-6" />
                  ) : (
                    <Utensils className="w-6 h-6 text-[#C85A28]" />
                  )}
                </div>
                <h3 className="text-base font-bold text-[#232A26] mb-1">
                  {activeSpace === 'library'
                    ? 'עדיין אין פריטים בקטגוריה זו'
                    : 'המתכונים שלנו מחכים למתכון הראשון'}
                </h3>
                <p className="text-sm text-[#5E6A64] mb-5 leading-relaxed">
                  {activeSpace === 'library'
                    ? 'זה המקום לרכז סיכומי שיעור, ספרים מעוררי השראה, סרטוני יוטיוב ופלייליסטים של ספוטיפיי עבור המחזור.'
                    : 'הכנת משהו טעים להפסקה בדשא של עיינות או לריטריט? שתפי את המתכון עם כולם.'}
                </p>
                <button
                  onClick={openAddModal}
                  className={
                    'inline-flex items-center gap-2 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all ' +
                    (isKitchen
                      ? 'bg-[#C85A28] hover:bg-[#AE4B1E]'
                      : 'bg-[#1F6F5B] hover:bg-[#185949]')
                  }
                >
                  <Plus className="w-4 h-4" />
                  {activeSpace === 'library' ? 'הוספת הפריט הראשון' : 'הוספת המתכון הראשון'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 min-w-0">
                {filteredItems.map((item) =>
                  item.space === 'kitchen' ? (
                    <article
                      key={item.id}
                      className="min-w-0 bg-white rounded-3xl border border-[#EEDAC9] p-4 sm:p-6 shadow-[0_4px_18px_rgba(200,90,40,0.06)] hover:shadow-[0_10px_26px_rgba(200,90,40,0.12)] hover:-translate-y-0.5 transition-all flex flex-col justify-between border-r-4 border-r-[#C85A28]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#C85A28] bg-[#FDF1E8] px-2.5 sm:px-3 py-1 rounded-full border border-[#F5D8C2]">
                            <Utensils className="w-3.5 h-3.5 shrink-0" />
                            המתכונים שלנו
                          </span>
                          {item.prepTime && (
                            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-[#5E6A64] bg-[#FCF9F5] px-2.5 py-1 rounded-full border border-[#EFE3D5]">
                              <Clock className="w-3.5 h-3.5 text-[#C85A28] shrink-0" />
                              {item.prepTime}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-bold text-[#232A26] mb-2 leading-snug break-words">
                          {item.title}
                        </h3>

                        {item.dietTags && item.dietTags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {item.dietTags.map((tag) => (
                              <span
                                key={tag}
                                className="text-[11px] font-medium bg-[#FFF5EC] text-[#9A471E] px-2 py-0.5 rounded-full border border-[#F2D8C2]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {item.note && (
                          <p className="text-xs sm:text-sm text-[#49524D] leading-relaxed mb-4 break-words">
                            {item.note}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#F4ECE3] flex items-center justify-between gap-2 flex-wrap">
                        <button
                          onClick={() => {
                            setSelectedRecipe(item);
                            setCheckedIngredients({});
                          }}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A28] hover:text-[#A44519] bg-[#FDF1E8] hover:bg-[#FBE4D2] px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl transition-colors"
                        >
                          למתכון המלא
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-1">
                          {item.recommendedBy && (
                            <span className="text-[11px] sm:text-xs text-[#6F7B75] ml-1">
                              מאת {item.recommendedBy}
                            </span>
                          )}
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1.5 sm:p-2 text-[#5E6A64] hover:text-[#C85A28] rounded-xl hover:bg-[#FDF1E8] transition-colors"
                            title="עריכת מתכון"
                            aria-label="עריכת מתכון"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleLike(item.id)}
                            className="inline-flex items-center gap-1 text-xs text-[#5E6A64] hover:text-rose-600 px-2 py-1.5 rounded-xl hover:bg-rose-50 transition-colors"
                          >
                            <Heart className="w-3.5 h-3.5" />
                            <span>{item.likes || 0}</span>
                          </button>
                          <button
                            onClick={() => handleShareWhatsApp(item)}
                            className="p-1.5 sm:p-2 text-[#5E6A64] hover:text-[#C85A28] rounded-xl hover:bg-[#FDF1E8] transition-colors"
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
                      className={
                        'min-w-0 bg-white rounded-3xl border border-[#DCE7E2] p-4 sm:p-6 shadow-[0_4px_18px_rgba(31,111,91,0.05)] hover:shadow-[0_10px_26px_rgba(31,111,91,0.11)] hover:-translate-y-0.5 transition-all flex flex-col justify-between border-r-4 ' +
                        (item.category === 'book'
                          ? 'border-r-[#1F6F5B]'
                          : item.category === 'youtube'
                          ? 'border-r-[#C2412D]'
                          : item.category === 'spotify'
                          ? 'border-r-[#1E7A56]'
                          : 'border-r-[#355C7D]')
                      }
                    >
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                          <span className="text-[11px] font-semibold text-[#4D5B55] bg-[#EFF5F2] px-2.5 sm:px-3 py-1 rounded-full break-words max-w-full">
                            {item.year} • {item.course}
                          </span>
                          <span
                            className={
                              'text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full border flex items-center gap-1 shrink-0 ' +
                              (CATEGORY_BADGE_STYLES[item.category] ||
                                'text-[#1F6F5B] bg-[#E8F4F0] border-[#C9E4DB]')
                            }
                          >
                            {item.category === 'book' && <BookOpen className="w-3.5 h-3.5" />}
                            {item.category === 'youtube' && (
                              <Youtube className="w-3.5 h-3.5 text-[#C2412D]" />
                            )}
                            {item.category === 'spotify' && (
                              <Music className="w-3.5 h-3.5 text-[#1E7A56]" />
                            )}
                            {item.category === 'material' && (
                              <FileText className="w-3.5 h-3.5 text-[#355C7D]" />
                            )}
                            {
                              STUDY_CATEGORIES.find((c) => c.id === item.category)?.label ||
                              'תוכן לימודי'
                            }
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-bold text-[#232A26] leading-snug mb-1 break-words">
                          {item.title}
                        </h3>

                        {item.creator && (
                          <p className="text-xs font-medium text-[#5E6A64] mb-3 break-words">
                            {item.creator}
                          </p>
                        )}

                        {item.quote && (
                          <blockquote className="my-3 pr-3 sm:pr-3.5 border-r-2 border-[#1F6F5B]/50 text-xs italic text-[#49524D] bg-[#F3F8F6] p-2.5 sm:p-3 rounded-l-2xl leading-relaxed break-words">
                            &ldquo;{item.quote}&rdquo;
                          </blockquote>
                        )}

                        {item.note && (
                          <p className="text-xs sm:text-sm text-[#49524D] leading-relaxed mb-4 break-words">
                            {item.note}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#EBF1EE] flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={
                                'inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl transition-all ' +
                                (item.category === 'youtube'
                                  ? 'bg-[#FDEEEB] text-[#C2412D] hover:bg-[#F9DDD7]'
                                  : item.category === 'spotify'
                                  ? 'bg-[#E7F6F0] text-[#1E7A56] hover:bg-[#D4EFE4]'
                                  : 'bg-[#E8F4F0] text-[#1F6F5B] hover:bg-[#D6EAE3]')
                              }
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
                            <span className="text-xs text-[#6F7B75] flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {item.duration}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 mr-auto">
                          {item.recommendedBy && (
                            <span className="text-[11px] sm:text-xs text-[#6F7B75] ml-1">
                              מאת {item.recommendedBy}
                            </span>
                          )}
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1.5 sm:p-2 text-[#5E6A64] hover:text-[#1F6F5B] rounded-xl hover:bg-[#EFF5F2] transition-colors"
                            title="עריכת פריט"
                            aria-label="עריכת פריט"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleLike(item.id)}
                            className="inline-flex items-center gap-1 text-xs text-[#5E6A64] hover:text-rose-600 px-2 py-1.5 rounded-xl hover:bg-rose-50 transition-colors"
                          >
                            <Heart className="w-3.5 h-3.5" />
                            <span>{item.likes || 0}</span>
                          </button>
                          <button
                            onClick={() => handleShareWhatsApp(item)}
                            className="p-1.5 sm:p-2 text-[#5E6A64] hover:text-[#1F6F5B] rounded-xl hover:bg-[#EFF5F2] transition-colors"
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
          </>
        )}
      </main>

      <button
        onClick={openAddModal}
        className={
          'md:hidden fixed bottom-20 left-4 z-30 flex items-center gap-1.5 px-4 py-3 rounded-2xl text-white text-xs font-bold shadow-[0_8px_22px_rgba(0,0,0,0.22)] active:scale-95 transition-all ' +
          topBarClass
        }
        aria-label="הוספת פריט חדש"
      >
        <Plus className="w-4 h-4" />
        <span>
          {isSchedule ? 'הוספת מפגש' : isKitchen ? 'הוספת מתכון' : 'הוספה'}
        </span>
      </button>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#DCE4E0] px-2 py-1.5 grid grid-cols-3 items-center z-30 shadow-[0_-4px_16px_rgba(35,42,38,0.05)]">
        <button
          onClick={() => setActiveSpace('library')}
          className={
            'flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ' +
            (activeSpace === 'library'
              ? 'text-[#1F6F5B] bg-[#EEF7F4]'
              : 'text-[#6F7B75]')
          }
        >
          <BookOpen className="w-5 h-5" />
          <span>ספריית לימוד</span>
        </button>

        <button
          onClick={() => setActiveSpace('schedule')}
          className={
            'flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ' +
            (activeSpace === 'schedule'
              ? 'text-[#355C7D] bg-[#EEF3F8]'
              : 'text-[#6F7B75]')
          }
        >
          <Calendar className="w-5 h-5" />
          <span>לוח מפגשים</span>
        </button>

        <button
          onClick={() => setActiveSpace('kitchen')}
          className={
            'flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ' +
            (activeSpace === 'kitchen'
              ? 'text-[#C85A28] bg-[#FFF7EE]'
              : 'text-[#6F7B75]')
          }
        >
          <Utensils className="w-5 h-5" />
          <span>המתכונים שלנו</span>
        </button>
      </nav>

      {isScheduleModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl md:rounded-3xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#232A26]">
                {editingSession
                  ? 'עריכת פרטי מפגש'
                  : 'ניהול סילבוס • ' + scheduleYear}
              </h2>
              <button
                onClick={() => setIsScheduleModalOpen(false)}
                className="p-2 rounded-xl text-[#5E6A64] hover:bg-[#F1F4F3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!editingSession && (
              <div className="grid grid-cols-2 gap-2 bg-[#F1F4F3] p-1 rounded-xl mb-5">
                <button
                  type="button"
                  onClick={() => setScheduleModalTab('single')}
                  className={
                    'py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ' +
                    (scheduleModalTab === 'single'
                      ? 'bg-white text-[#355C7D] shadow-sm'
                      : 'text-[#5E6A64]')
                  }
                >
                  <Plus className="w-4 h-4" />
                  מפגש בודד / עדכון
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleModalTab('bulk')}
                  className={
                    'py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ' +
                    (scheduleModalTab === 'bulk'
                      ? 'bg-white text-[#355C7D] shadow-sm'
                      : 'text-[#5E6A64]')
                  }
                >
                  <Upload className="w-4 h-4" />
                  ייבוא מרוכז (לשנים הבאות)
                </button>
              </div>
            )}

            {scheduleModalTab === 'single' ? (
              <form onSubmit={handleSaveSingleSession} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#49524D] mb-1">סוג יום</label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {[
                      { id: 'course', label: 'שיעור קורס' },
                      { id: 'zoom', label: 'מפגש זום' },
                      { id: 'free', label: 'שישי פנוי' },
                      { id: 'makeup', label: 'השלמה' },
                      { id: 'event', label: 'אירוע/רטריט' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSType(t.id)}
                        className={
                          'py-2 px-1.5 rounded-xl text-xs font-semibold border ' +
                          (sType === t.id
                            ? t.id === 'zoom'
                              ? 'bg-sky-100 border-sky-600 text-sky-900'
                              : 'bg-[#E6EEF5] border-[#355C7D] text-[#274661]'
                            : 'bg-[#F9FBFA] border-[#DCE4E0] text-[#4F5D57]')
                        }
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">תאריך</label>
                    <input
                      type="date"
                      required
                      value={sDate}
                      onChange={(e) => setSDate(e.target.value)}
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">יום בשבוע</label>
                    <select
                      value={sDayName}
                      onChange={(e) => setSDayName(e.target.value)}
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-2.5 py-2 text-xs"
                    >
                      <option value="שישי">שישי</option>
                      <option value="חמישי">חמישי</option>
                      <option value="ראשון">ראשון</option>
                      <option value="שני">שני</option>
                      <option value="שלישי">שלישי</option>
                      <option value="רביעי">רביעי</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">שעות</label>
                    <input
                      type="text"
                      value={sHours}
                      onChange={(e) => setSHours(e.target.value)}
                      placeholder="08:30-13:30"
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#49524D] mb-1">
                    נושא / שם הקורס *
                  </label>
                  <input
                    type="text"
                    required
                    value={sTitle}
                    onChange={(e) => setSTitle(e.target.value)}
                    placeholder="למשל: התמקדות + התמקדות ככלי טיפולי"
                    className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">מרצה</label>
                    <input
                      type="text"
                      value={sLecturer}
                      onChange={(e) => setSLecturer(e.target.value)}
                      placeholder="שם המרצה"
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      כיתה / מיקום
                    </label>
                    <input
                      type="text"
                      value={sLocation}
                      onChange={(e) => setSLocation(e.target.value)}
                      placeholder={sType === 'zoom' ? 'Zoom (מקוון)' : 'למשל: ספריה / אולם ויצמן'}
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#49524D] mb-1">
                    קישור לזום (אופציונלי)
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={sZoomUrl}
                    onChange={(e) => setSZoomUrl(e.target.value)}
                    placeholder="https://zoom.us/j/..."
                    className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#49524D] mb-1">הערה</label>
                  <input
                    type="text"
                    value={sNote}
                    onChange={(e) => setSNote(e.target.value)}
                    placeholder="הערה קצרה למחזור..."
                    className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingSchedule}
                  className="w-full disabled:opacity-50 bg-[#355C7D] hover:bg-[#2A4964] text-white py-3 rounded-xl text-sm font-bold shadow-sm"
                >
                  {savingSchedule
                    ? 'שומר בענן...'
                    : editingSession
                    ? 'שמירת שינויים בענן'
                    : 'הוספה ללוח השנה'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleBulkImport} className="space-y-3.5">
                <div className="bg-[#F2F6FA] border border-[#D4DFEA] rounded-2xl p-3 text-xs text-[#3B4D5E] space-y-1.5">
                  <p className="font-bold text-[#355C7D]">איך מייבאים סילבוס חדש בשנה הבאה?</p>
                  <p>
                    מדביקים כאן רשימת שורות בפורמט אחיד (ניתן להוסיף קישור זום בעמודה השביעית):
                  </p>
                  <div
                    className="bg-white p-2 rounded-lg text-[11px] text-[#232A26] border border-[#DCE5EE] font-mono"
                    dir="ltr"
                  >
                    22/10/2027 | שישי | 08:30-13:30 | שם הקורס | שם המרצה | כיתה או Zoom | קישור זום
                  </div>
                </div>

                <textarea
                  rows={6}
                  required
                  value={bulkImportText}
                  onChange={(e) => setBulkImportText(e.target.value)}
                  placeholder={
                    '22/10/2027 | שישי | 08:30-13:30 | פסיכופתולוגיה | ד"ר כהן | אולם ויצמן\n29/10/2027 | שישי | 08:30-13:30 | מפגש זום | ד"ר כהן | Zoom | https://zoom.us/j/123456'
                  }
                  className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl p-3 text-xs leading-relaxed"
                />

                <button
                  type="submit"
                  disabled={savingSchedule}
                  className="w-full disabled:opacity-50 bg-[#355C7D] hover:bg-[#2A4964] text-white py-3 rounded-xl text-sm font-bold shadow-sm"
                >
                  {savingSchedule ? 'מייבא לענן...' : 'ייבוא מפגשים ל-' + scheduleYear}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl md:rounded-3xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#232A26]">
                {editingItem ? 'עריכת פריט קיים' : 'שיתוף עם מחזור 2026'}
              </h2>
              <button
                onClick={closeFormModal}
                className="p-2 rounded-xl text-[#5E6A64] hover:bg-[#F1F4F3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!editingItem && (
              <div className="grid grid-cols-2 gap-2 bg-[#F1F4F3] p-1 rounded-xl mb-5">
                <button
                  type="button"
                  onClick={() => setFormSpace('library')}
                  className={
                    'py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ' +
                    (formSpace === 'library'
                      ? 'bg-white text-[#1F6F5B] shadow-sm'
                      : 'text-[#5E6A64]')
                  }
                >
                  <BookOpen className="w-4 h-4" />
                  ספריית הלימוד
                </button>
                <button
                  type="button"
                  onClick={() => setFormSpace('kitchen')}
                  className={
                    'py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ' +
                    (formSpace === 'kitchen'
                      ? 'bg-white text-[#C85A28] shadow-sm'
                      : 'text-[#5E6A64]')
                  }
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
                    <label className="block text-xs font-bold text-[#49524D] mb-1.5">
                      סוג התוכן
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {STUDY_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setFormCategory(cat.id)}
                          className={
                            'py-2 px-2 rounded-xl text-xs font-semibold border transition-all ' +
                            (formCategory === cat.id
                              ? 'bg-[#E3F1EC] border-[#1F6F5B] text-[#175747]'
                              : 'bg-[#F9FBFA] border-[#DCE4E0] text-[#4F5D57]')
                          }
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#49524D] mb-1">שנה</label>
                      <select
                        value={formYear}
                        onChange={(e) => {
                          setFormYear(e.target.value);
                          setFormCourse(YEARS_AND_COURSES[e.target.value][0]);
                        }}
                        className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3 py-2 text-xs font-medium"
                      >
                        {Object.keys(YEARS_AND_COURSES).map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#49524D] mb-1">קורס</label>
                      <select
                        value={formCourse}
                        onChange={(e) => setFormCourse(e.target.value)}
                        className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3 py-2 text-xs font-medium"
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
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      כותרת / שם הפריט *
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="למשל: הגוף זוכר / סיכום שיעור 2 / פלייליסט לנשימה"
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#49524D] mb-1">
                        מחבר / אמן / מרצה
                      </label>
                      <input
                        type="text"
                        value={formCreator}
                        onChange={(e) => setFormCreator(e.target.value)}
                        placeholder="שם היוצר/ת"
                        className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#49524D] mb-1">
                        משך (אופציונלי)
                      </label>
                      <input
                        type="text"
                        value={formDuration}
                        onChange={(e) => setFormDuration(e.target.value)}
                        placeholder="למשל: 18 דק'"
                        className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      קישור (יוטיוב, ספוטיפיי, Google Drive וכו')
                    </label>
                    <input
                      type="url"
                      value={formUrl}
                      onChange={(e) => setFormUrl(e.target.value)}
                      placeholder="https://..."
                      dir="ltr"
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm text-left"
                    />
                  </div>

                  {formCategory === 'book' && (
                    <div>
                      <label className="block text-xs font-bold text-[#49524D] mb-1">
                        ציטוט נבחר מהספר (אופציונלי)
                      </label>
                      <textarea
                        rows={2}
                        value={formQuote}
                        onChange={(e) => setFormQuote(e.target.value)}
                        placeholder="משפט שנשאר איתך..."
                        className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      הערה אישית / הקשר לשיעור
                    </label>
                    <textarea
                      rows={2}
                      value={formNote}
                      onChange={(e) => setFormNote(e.target.value)}
                      placeholder="למה כדאי להכיר את זה?"
                      className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      שם המתכון *
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="למשל: מאפינס ירקות קלויים / עוגיות טחינה"
                      className="w-full bg-[#FFFBF7] border border-[#EED9C8] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      זמן הכנה
                    </label>
                    <input
                      type="text"
                      value={formPrepTime}
                      onChange={(e) => setFormPrepTime(e.target.value)}
                      placeholder="למשל: 25 דקות"
                      className="w-full bg-[#FFFBF7] border border-[#EED9C8] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1.5">
                      תגיות
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {DIETARY_TAGS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleDietTag(tag)}
                          className={
                            'px-2.5 py-1 rounded-lg text-xs font-semibold border ' +
                            (formDietTags.includes(tag)
                              ? 'bg-[#FDF1E8] border-[#C85A28] text-[#C85A28]'
                              : 'bg-[#FFFBF7] border-[#EED9C8] text-[#6B4A37]')
                          }
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      תיאור קצר
                    </label>
                    <input
                      type="text"
                      value={formNote}
                      onChange={(e) => setFormNote(e.target.value)}
                      placeholder="שורה קצרה על המנה..."
                      className="w-full bg-[#FFFBF7] border border-[#EED9C8] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      מצרכים (כל מצרך בשורה נפרדת)
                    </label>
                    <textarea
                      rows={4}
                      value={formIngredients}
                      onChange={(e) => setFormIngredients(e.target.value)}
                      placeholder={'כוס קמח שקדים\n2 ביצים\nחצי כפית מלח'}
                      className="w-full bg-[#FFFBF7] border border-[#EED9C8] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#49524D] mb-1">
                      אופן ההכנה
                    </label>
                    <textarea
                      rows={4}
                      value={formInstructions}
                      onChange={(e) => setFormInstructions(e.target.value)}
                      placeholder="שלבי ההכנה..."
                      className="w-full bg-[#FFFBF7] border border-[#EED9C8] rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#49524D] mb-1">
                  השם שלך (אופציונלי)
                </label>
                <input
                  type="text"
                  value={formRecommendedBy}
                  onChange={(e) => setFormRecommendedBy(e.target.value)}
                  placeholder="מי משתף/ת?"
                  className="w-full bg-[#F9FBFA] border border-[#DCE4E0] rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={
                  'w-full disabled:opacity-50 text-white py-3 rounded-xl text-sm font-bold shadow-sm transition-all ' +
                  (formSpace === 'kitchen'
                    ? 'bg-[#C85A28] hover:bg-[#AE4B1E]'
                    : 'bg-[#1F6F5B] hover:bg-[#185949]')
                }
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
          <div className="bg-white w-full max-w-lg rounded-t-3xl md:rounded-3xl max-h-[88vh] overflow-y-auto p-5 sm:p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#C85A28]">המתכונים שלנו</span>
                <h2 className="text-lg sm:text-xl font-bold text-[#232A26] break-words">
                  {selectedRecipe.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedRecipe(null)}
                className="p-2 rounded-xl text-[#5E6A64] hover:bg-[#F1F4F3] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 && (
              <div className="mb-5">
                <h3 className="text-sm font-bold text-[#232A26] mb-2">
                  מצרכים (לחצי לסימון תוך כדי הכנה):
                </h3>
                <ul className="space-y-2">
                  {selectedRecipe.ingredients.map((ing, idx) => {
                    const checked = !!checkedIngredients[idx];
                    return (
                      <li
                        key={idx}
                        onClick={() =>
                          setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className={
                          'flex items-center gap-2.5 p-2.5 rounded-xl border text-sm cursor-pointer transition-all break-words ' +
                          (checked
                            ? 'bg-[#F3F5F4] border-transparent text-[#8A948D] line-through'
                            : 'bg-[#FFFBF7] border-[#EED9C8] text-[#232A26]')
                        }
                      >
                        <CheckCircle2
                          className={
                            'w-4 h-4 shrink-0 ' +
                            (checked ? 'text-[#1F6F5B]' : 'text-[#C5BDB0]')
                          }
                        />
                        <span className="min-w-0 break-words">{ing}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {selectedRecipe.instructions && (
              <div className="mb-5">
                <h3 className="text-sm font-bold text-[#232A26] mb-2">אופן ההכנה:</h3>
                <div className="bg-[#FFFBF7] rounded-2xl p-4 text-sm text-[#3E4741] whitespace-pre-line leading-relaxed border border-[#EED9C8] break-words">
                  {selectedRecipe.instructions}
                </div>
              </div>
            )}

            <button
              onClick={() => handleShareWhatsApp(selectedRecipe)}
              className="w-full flex items-center justify-center gap-2 bg-[#C85A28] hover:bg-[#AE4B1E] text-white py-3 rounded-xl text-sm font-bold"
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
