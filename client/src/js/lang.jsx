// Multi-language support (bonus): English, French and Persian.
// every page asks t("key") for its text, and gets it in the language the customer picked
import {createContext,useContext,useEffect,useState} from "react";
import en from "../data/lang/en.json";
import fr from "../data/lang/fr.json";
import fa from "../data/lang/fa.json";


const ALtexts = {en,fr,fa};

// the buttons in the navbar
export const LANGS = [["en","EN"],["fr","FR"],["fa","فا"]];

// for dates. Persian keeps the normal calendar so the dates match the database
const LOCALES = {en: "en-CA",fr: "fr-CA",fa: "fa-IR-u-ca-gregory"};

const LangContext = createContext(null);


export const LangProvider = ({children}) => {
    // the choice is remembered in the browser
    const [lang,setlang] = useState(() => localStorage.getItem("hussainis_lang") || "en");

    // Persian is written right to left, so the whole page flips
    useEffect(() => {
        localStorage.setItem("hussainis_lang",lang);
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    },[lang]);

    // t("cart.title") -> "Your cart". {words} are filled in: t("order.number",{id: 5}) -> "Order #5"
    // a missing text falls back to English, then to the fallback (used for text from the database)
    const t = (key,vars = {},fallback) => {
        let text = ALtexts[lang][key] ?? en[key] ?? fallback ?? key;
        for (const k in vars) text = text.replaceAll("{" + k + "}",vars[k]);
        return text;
    };

    return (
        <LangContext.Provider value={{lang,setlang,t,locale: LOCALES[lang]}}>
            {children}
        </LangContext.Provider>
    );
};


// const {t,lang,setlang,locale} = uselang();
export const uselang = () => useContext(LangContext);
