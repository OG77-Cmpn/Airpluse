import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Lang = "en" | "hi" | "mr";

const translations = {
  en: {
    "nav.home": "Home",
    "nav.dashboard": "Dashboard",
    "nav.map": "Pollution Map",
    "nav.report": "Report Pollution",
    "nav.complaints": "My Complaints",
    "nav.admin": "Admin",
    "nav.contact": "Contact",
    "nav.login": "Sign In",
    "nav.logout": "Sign Out",
    "auth.signin": "Sign In",
    "auth.signup": "Create Account",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.name": "Full Name",
    "auth.adminCode": "Admin Authorization Code (optional)",
    "auth.adminCodeHint": "Leave blank for regular user account",
    "auth.google": "Continue with Google",
    "auth.haveAccount": "Already have an account?",
    "auth.noAccount": "Don't have an account?",
    "complaint.title": "Report Pollution",
    "complaint.subtitle": "Help your community by reporting pollution incidents.",
    "complaint.name": "Your Name",
    "complaint.location": "Location / Area",
    "complaint.useGPS": "Use my current location",
    "complaint.type": "Pollution Type",
    "complaint.description": "Description",
    "complaint.submit": "Submit Complaint",
    "complaint.success": "Complaint submitted successfully",
    "myComplaints.title": "My Complaints",
    "myComplaints.empty": "You haven't reported any pollution yet.",
    "status.pending": "Pending",
    "status.under_review": "Under Review",
    "status.resolved": "Resolved",
    "type.garbage_burning": "Garbage Burning",
    "type.construction_dust": "Construction Dust",
    "type.vehicle_smoke": "Vehicle Smoke",
    "type.industrial_pollution": "Industrial Pollution",
    "type.other": "Other",
    "admin.title": "Admin Dashboard",
    "admin.complaints": "All Complaints",
    "admin.analytics": "Analytics",
    "admin.filter": "Filter",
    "admin.translate": "Translate",
    "notif.title": "Notifications",
    "notif.empty": "No notifications yet",
    "notif.markAllRead": "Mark all read",
  },
  hi: {
    "nav.home": "होम",
    "nav.dashboard": "डैशबोर्ड",
    "nav.map": "प्रदूषण मानचित्र",
    "nav.report": "प्रदूषण रिपोर्ट करें",
    "nav.complaints": "मेरी शिकायतें",
    "nav.admin": "एडमिन",
    "nav.contact": "संपर्क",
    "nav.login": "साइन इन",
    "nav.logout": "साइन आउट",
    "auth.signin": "साइन इन",
    "auth.signup": "खाता बनाएं",
    "auth.email": "ईमेल",
    "auth.password": "पासवर्ड",
    "auth.name": "पूरा नाम",
    "auth.adminCode": "एडमिन प्राधिकरण कोड (वैकल्पिक)",
    "auth.adminCodeHint": "सामान्य उपयोगकर्ता के लिए खाली छोड़ें",
    "auth.google": "Google के साथ जारी रखें",
    "auth.haveAccount": "पहले से खाता है?",
    "auth.noAccount": "खाता नहीं है?",
    "complaint.title": "प्रदूषण रिपोर्ट करें",
    "complaint.subtitle": "प्रदूषण की घटनाओं की रिपोर्ट करके अपने समुदाय की मदद करें।",
    "complaint.name": "आपका नाम",
    "complaint.location": "स्थान / क्षेत्र",
    "complaint.useGPS": "मेरा वर्तमान स्थान उपयोग करें",
    "complaint.type": "प्रदूषण प्रकार",
    "complaint.description": "विवरण",
    "complaint.submit": "शिकायत दर्ज करें",
    "complaint.success": "शिकायत सफलतापूर्वक दर्ज की गई",
    "myComplaints.title": "मेरी शिकायतें",
    "myComplaints.empty": "आपने अभी तक कोई प्रदूषण रिपोर्ट नहीं की है।",
    "status.pending": "लंबित",
    "status.under_review": "समीक्षाधीन",
    "status.resolved": "हल हो गया",
    "type.garbage_burning": "कचरा जलाना",
    "type.construction_dust": "निर्माण धूल",
    "type.vehicle_smoke": "वाहन धुआं",
    "type.industrial_pollution": "औद्योगिक प्रदूषण",
    "type.other": "अन्य",
    "admin.title": "एडमिन डैशबोर्ड",
    "admin.complaints": "सभी शिकायतें",
    "admin.analytics": "विश्लेषण",
    "admin.filter": "फ़िल्टर",
    "admin.translate": "अनुवाद",
    "notif.title": "सूचनाएं",
    "notif.empty": "अभी तक कोई सूचना नहीं",
    "notif.markAllRead": "सभी को पढ़ा हुआ चिह्नित करें",
  },
  mr: {
    "nav.home": "मुख्यपृष्ठ",
    "nav.dashboard": "डॅशबोर्ड",
    "nav.map": "प्रदूषण नकाशा",
    "nav.report": "प्रदूषण नोंदवा",
    "nav.complaints": "माझ्या तक्रारी",
    "nav.admin": "अ‍ॅडमिन",
    "nav.contact": "संपर्क",
    "nav.login": "साइन इन",
    "nav.logout": "साइन आउट",
    "auth.signin": "साइन इन",
    "auth.signup": "खाते तयार करा",
    "auth.email": "ईमेल",
    "auth.password": "पासवर्ड",
    "auth.name": "पूर्ण नाव",
    "auth.adminCode": "अ‍ॅडमिन प्राधिकरण कोड (पर्यायी)",
    "auth.adminCodeHint": "सामान्य वापरकर्त्यासाठी रिकामे ठेवा",
    "auth.google": "Google सह सुरू ठेवा",
    "auth.haveAccount": "आधीच खाते आहे?",
    "auth.noAccount": "खाते नाही?",
    "complaint.title": "प्रदूषण नोंदवा",
    "complaint.subtitle": "प्रदूषणाच्या घटना नोंदवून आपल्या समाजाला मदत करा.",
    "complaint.name": "तुमचे नाव",
    "complaint.location": "ठिकाण / क्षेत्र",
    "complaint.useGPS": "माझे सध्याचे स्थान वापरा",
    "complaint.type": "प्रदूषण प्रकार",
    "complaint.description": "वर्णन",
    "complaint.submit": "तक्रार सबमिट करा",
    "complaint.success": "तक्रार यशस्वीरित्या नोंदवली",
    "myComplaints.title": "माझ्या तक्रारी",
    "myComplaints.empty": "तुम्ही अद्याप कोणतेही प्रदूषण नोंदवलेले नाही.",
    "status.pending": "प्रलंबित",
    "status.under_review": "पुनरावलोकनाधीन",
    "status.resolved": "निराकरण झाले",
    "type.garbage_burning": "कचरा जाळणे",
    "type.construction_dust": "बांधकाम धूळ",
    "type.vehicle_smoke": "वाहन धूर",
    "type.industrial_pollution": "औद्योगिक प्रदूषण",
    "type.other": "इतर",
    "admin.title": "अ‍ॅडमिन डॅशबोर्ड",
    "admin.complaints": "सर्व तक्रारी",
    "admin.analytics": "विश्लेषण",
    "admin.filter": "फिल्टर",
    "admin.translate": "भाषांतर",
    "notif.title": "सूचना",
    "notif.empty": "अद्याप कोणत्याही सूचना नाहीत",
    "notif.markAllRead": "सर्व वाचले म्हणून चिन्हांकित करा",
  },
} as const;

type TranslationKey = keyof typeof translations.en;

interface I18nContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? (localStorage.getItem("airpluse-lang") as Lang | null) : null;
    if (saved && ["en", "hi", "mr"].includes(saved)) setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("airpluse-lang", l);
  };

  const t = (key: TranslationKey) => translations[lang][key] || translations.en[key] || key;

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

export const LANG_NAMES: Record<Lang, string> = { en: "English", hi: "हिन्दी", mr: "मराठी" };
