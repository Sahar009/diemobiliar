"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Locale = "de" | "fr" | "it" | "en";

export const LOCALES: { code: Locale; label: string }[] = [
  { code: "de", label: "DE" },
  { code: "fr", label: "FR" },
  { code: "it", label: "IT" },
  { code: "en", label: "EN" },
];

const dictionaries = {
  de: {
    "nav.privatpersonen": "Privatpersonen",
    "nav.unternehmen": "Unternehmen",
    "nav.ueberUns": "Über uns",
    "nav.servicesKontakt": "Services & Kontakt",
    "nav.angebot": "Angebot",
    "nav.login": "Login",
    "nav.search": "Suchen",
    "nav.searchPlaceholder": "Suchen…",
    "banner.demo": "Demo-Projekt — kein offizieller Versicherungsservice. Alle Produkte, Preise und Dokumente sind illustrativ.",
    "hero.eyebrow": "Suissepartout",
    "hero.title": "Besser zusammen die Schweiz entdecken.",
    "hero.cta": "Mehr erfahren",
    "brand.years": "200 Jahre",
    "services.title": "Online-Services nutzen",
    "services.premiumTitle": "Möchten Sie eine Prämie berechnen?",
    "services.premiumCta": "Prämie berechnen",
    "services.damageTitle": "Ist ein Schaden eingetreten?",
    "services.damageCta": "Schaden melden",
    "services.emergency": "24h-Notfallhilfe",
    "services.address": "Adressänderung melden",
    "services.policy": "Police einsehen und anpassen",
    "services.all": "Alle Online-Services",
    "services.allSub": "Weitere digitale Services nutzen",
    "modal.title": "Informieren & Prämie berechnen",
    "modal.subtitle": "Finden Sie die passenden Produkte, erhalten Sie relevante Informationen und berechnen Sie Ihren individuellen Bonus – ganz einfach online.",
    "modal.private": "Privat-\npersonen",
    "modal.business": "Unternehmen",
    "modal.close": "Schliessen",
    "offers.title": "Angebote entdecken",
    "offers.slide1": "Wohnen & Eigentum",
    "offers.slide2": "Haftpflicht & Recht",
    "offers.slide3": "Fahrzeuge & Reisen",
    "offers.slide4": "Gesundheit & Vorsorge",
    "offers.slide5": "Reisen & Abenteuer",
    "offers.slide6": "Unternehmen & Betrieb",
    "offers.prev": "Zurück",
    "offers.next": "Weiter",
    "guide.title": "Das Leben in vollen Zügen geniessen – mit der Mobiliar an Ihrer Seite",
    "guide.subtitle": "Erhalten Sie hilfreiche Tipps in unseren Ratgebern und finden Sie die passende Versicherung für Ihre individuelle Situation.",
    "guide.home.title": "Eigenheim",
    "guide.home.desc": "Ob Sie ein Eigenheim bauen, eine Hypothek abbezahlen oder eine neue aufnehmen – die Mobiliar hat die passende Lösung für Sie.",
    "guide.move.title": "Umzugsstress reduzieren",
    "guide.move.desc": "Ausmisten, sortieren, ein- und wieder auspacken am neuen Ort. Wir zeigen Ihnen, wie Sie den Umzug möglichst effizient angehen.",
    "guide.prevention.title": "Vorsorge kennt kein Alter",
    "guide.prevention.desc": "In welcher Lebensphase Sie sich auch befinden – wir bereiten Sie vor. Alles Wissenswerte zur Vorsorge.",
    "guide.young.title": "Rabatte für junge Leute",
    "guide.young.desc": "Versicherungen und Vorteile für alle bis 26 Jahre – sicher, was auch kommt.",
  },
  fr: {
    "nav.privatpersonen": "Privés",
    "nav.unternehmen": "Entreprises",
    "nav.ueberUns": "À propos",
    "nav.servicesKontakt": "Services & Contact",
    "nav.angebot": "Offre",
    "nav.login": "Login",
    "nav.search": "Rechercher",
    "nav.searchPlaceholder": "Rechercher…",
    "banner.demo": "Projet de démonstration — pas un service d'assurance officiel. Tous les produits, prix et documents sont illustratifs.",
    "hero.eyebrow": "Suissepartout",
    "hero.title": "Mieux découvrir la Suisse ensemble.",
    "hero.cta": "En savoir plus",
    "brand.years": "200 ans",
    "services.title": "Utiliser les services en ligne",
    "services.premiumTitle": "Souhaitez-vous calculer une prime ?",
    "services.premiumCta": "Calculer la prime",
    "services.damageTitle": "Un sinistre est-il survenu ?",
    "services.damageCta": "Déclarer un sinistre",
    "services.emergency": "Assistance d'urgence 24h",
    "services.address": "Signaler un changement d'adresse",
    "services.policy": "Consulter et adapter la police",
    "services.all": "Tous les services en ligne",
    "services.allSub": "Utiliser d'autres services digitaux",
    "modal.title": "S'informer & calculer votre bonus",
    "modal.subtitle": "Trouvez les bons produits, obtenez des informations pertinentes et calculez votre bonus individuel – tout en ligne.",
    "modal.private": "Privés",
    "modal.business": "Entreprises",
    "modal.close": "Fermer",
    "offers.title": "Découvrir les offres",
    "offers.slide1": "Habitation & Propriété",
    "offers.slide2": "Responsabilité & Droit",
    "offers.slide3": "Véhicules & Voyages",
    "offers.slide4": "Santé & Prévoyance",
    "offers.slide5": "Voyages & Aventure",
    "offers.slide6": "Entreprise & Activité",
    "offers.prev": "Précédent",
    "offers.next": "Suivant",
    "guide.title": "Vivre pleinement sa vie – avec la Mobilière à vos côtés",
    "guide.subtitle": "Recevez des conseils utiles dans nos guides et trouvez l'assurance adaptée à votre situation individuelle.",
    "guide.home.title": "Logement en propriété",
    "guide.home.desc": "Que vous construisiez, amortissiez une hypothèque ou en contractiez une nouvelle – la Mobilière a la solution qu'il vous faut.",
    "guide.move.title": "Réduire le stress du déménagement",
    "guide.move.desc": "Désencombrer, trier, emballer et tout déballer au nouvel endroit. Nous vous montrons comment déménager efficacement.",
    "guide.prevention.title": "La prévoyance n'a pas d'âge",
    "guide.prevention.desc": "Peu importe la phase de votre vie – nous vous préparons. Tout ce qu'il faut savoir sur la prévoyance.",
    "guide.young.title": "Réductions pour les jeunes",
    "guide.young.desc": "Assurances et avantages pour tous jusqu'à 26 ans – en sécurité quoi qu'il arrive.",
  },
  it: {
    "nav.privatpersonen": "Privati",
    "nav.unternehmen": "Aziende",
    "nav.ueberUns": "Chi siamo",
    "nav.servicesKontakt": "Servizi & Contatto",
    "nav.angebot": "Offerta",
    "nav.login": "Login",
    "nav.search": "Cerca",
    "nav.searchPlaceholder": "Cerca…",
    "banner.demo": "Progetto dimostrativo — non un servizio assicurativo ufficiale. Tutti i prodotti, i prezzi e i documenti sono illustrativi.",
    "hero.eyebrow": "Suissepartout",
    "hero.title": "Scoprire insieme la Svizzera, meglio.",
    "hero.cta": "Scopri di più",
    "brand.years": "200 anni",
    "services.title": "Utilizzare i servizi online",
    "services.premiumTitle": "Volete calcolare un premio?",
    "services.premiumCta": "Calcolare il premio",
    "services.damageTitle": "Si è verificato un sinistro?",
    "services.damageCta": "Segnalare un sinistro",
    "services.emergency": "Assistenza d'emergenza 24h",
    "services.address": "Segnalare cambio di indirizzo",
    "services.policy": "Visualizzare e adattare la polizza",
    "services.all": "Tutti i servizi online",
    "services.allSub": "Utilizzare altri servizi digitali",
    "modal.title": "Informarsi & calcolare il bonus",
    "modal.subtitle": "Trovate i prodotti giusti, ottenete informazioni rilevanti e calcolate il vostro bonus individuale – tutto online.",
    "modal.private": "Privati",
    "modal.business": "Aziende",
    "modal.close": "Chiudere",
    "offers.title": "Scoprire le offerte",
    "offers.slide1": "Abitazione & Proprietà",
    "offers.slide2": "Responsabilità & Diritto",
    "offers.slide3": "Veicoli & Viaggi",
    "offers.slide4": "Salute & Previdenza",
    "offers.slide5": "Viaggi & Avventura",
    "offers.slide6": "Azienda & Attività",
    "offers.prev": "Indietro",
    "offers.next": "Avanti",
    "guide.title": "Vivere la vita al massimo – con la Mobiliare al vostro fianco",
    "guide.subtitle": "Ottenete consigli utili nelle nostre guide e trovate l'assicurazione giusta per la vostra situazione individuale.",
    "guide.home.title": "Casa propria",
    "guide.home.desc": "Che si tratti di costruire casa, ammortizzare un'ipoteca o stipularne una nuova – la Mobiliare ha la soluzione giusta per voi.",
    "guide.move.title": "Ridurre lo stress del trasloco",
    "guide.move.desc": "Fare spazio, ordinare, fare e disfare i bagagli nel nuovo posto. Vi mostriamo come affrontare il trasloco in modo efficiente.",
    "guide.prevention.title": "La previdenza non conosce età",
    "guide.prevention.desc": "In qualsiasi fase della vita vi troviate – vi prepariamo. Tutto quello che c'è da sapere sulla previdenza.",
    "guide.young.title": "Sconti per i giovani",
    "guide.young.desc": "Assicurazioni e vantaggi per tutti fino a 26 anni – al sicuro, qualsiasi cosa accada.",
  },
  en: {
    "nav.privatpersonen": "Private individuals",
    "nav.unternehmen": "Businesses",
    "nav.ueberUns": "About us",
    "nav.servicesKontakt": "Services & Contact",
    "nav.angebot": "Products",
    "nav.login": "Login",
    "nav.search": "Search",
    "nav.searchPlaceholder": "Search…",
    "banner.demo": "Demo project — not an official insurance service. All products, prices and documents are illustrative.",
    "hero.eyebrow": "Suissepartout",
    "hero.title": "Better together discovering Switzerland.",
    "hero.cta": "Learn more",
    "brand.years": "200 Jahre",
    "services.title": "Use online services",
    "services.premiumTitle": "Would you like to calculate a premium?",
    "services.premiumCta": "Calculate premium",
    "services.damageTitle": "Has any damage occurred?",
    "services.damageCta": "Report damage",
    "services.emergency": "24-hour emergency assistance",
    "services.address": "Report address change",
    "services.policy": "View and adjust policy",
    "services.all": "All online services",
    "services.allSub": "Use other digital services",
    "modal.title": "Get information & calculate your bonus",
    "modal.subtitle": "Find the right products, get relevant information and calculate your individual bonus – all easily online.",
    "modal.private": "Private\nindividuals",
    "modal.business": "Business",
    "modal.close": "Close",
    "offers.title": "Discover offers",
    "offers.slide1": "Housing & Ownership",
    "offers.slide2": "Liability & Law",
    "offers.slide3": "Vehicles & Travel",
    "offers.slide4": "Health & Prevention",
    "offers.slide5": "Travel & Adventure",
    "offers.slide6": "Business & Company",
    "offers.prev": "Previous",
    "offers.next": "Next",
    "guide.title": "Live life to the fullest – with Mobiliar by your side",
    "guide.subtitle": "Get helpful tips in our guides and find the right insurance for your individual situation.",
    "guide.home.title": "Own home",
    "guide.home.desc": "Whether you're building your own home, paying off a mortgage or taking out a new one, Mobiliar has the right solution for you.",
    "guide.move.title": "Reduce moving stress",
    "guide.move.desc": "Decluttering, sorting, packing, and unpacking everything again at the new place. We'll show you how to approach moving as efficiently as possible.",
    "guide.prevention.title": "Prevention knows no age",
    "guide.prevention.desc": "No matter what stage of life you're in, we'll prepare you. Everything you need to know about preventive care.",
    "guide.young.title": "Discounts for young people",
    "guide.young.desc": "Insurance and benefits for everyone up to 26 years old – safe, whatever comes.",
  },
} as const;

export type TranslationKey = keyof (typeof dictionaries)["de"];

const I18nContext = createContext<{
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: TranslationKey) => string;
}>({ locale: "de", setLocale: () => {}, t: (k) => k });

const STORAGE_KEY = "dm_locale";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("de");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (stored && LOCALES.some((l) => l.code === stored)) setLocaleState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    window.localStorage.setItem(STORAGE_KEY, l);
  };

  const t = (key: TranslationKey) => dictionaries[locale][key] ?? key;

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
