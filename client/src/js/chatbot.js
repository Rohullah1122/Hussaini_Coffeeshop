// The "AI" assistant: matches keywords from chatbot.json, then builds the answer from live data
// (the menu from the database, the user's own orders), so it changes when the admin changes the menu
import ALanswers from "../data/chatbot.json";
import cafe from "../data/cafe.json";
import {money,prettytime} from "./helpers.js";


const lastorder = (user,ALorders) => {
    if (!user) return "Log in and I can tell you what you ordered last time.";

    const ALmine = ALorders
        .filter((o) => o.user_id === user.id)
        .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

    if (!ALmine.length) return "You haven't ordered yet. Our Caramel Oat Latte is a great first pick!";

    const names = ALmine[0].items.map((i) => (i.quantity > 1 ? i.quantity + "x " : "") + i.item_name);
    return "Your previous order was " + names.join(" and ") + ".";
};


// customers with history get their favorite, everyone else gets the most popular drink
const recommend = (user,ALorders,ALmenu) => {
    const ALmine = user ? ALorders.filter((o) => o.user_id === user.id) : [];


    //recommend based on previous orders history
    if (ALmine.length) {
        const counts = {};
        ALmine.forEach((o) => o.items.forEach((i) => { counts[i.item_name] = (counts[i.item_name] || 0) + i.quantity; }));
        const fav = Object.keys(counts).sort((a,b) => counts[b] - counts[a])[0];
        const today = onsale(ALmenu).find((m) => m.is_special);
        return "Based on your orders, you love the " + fav + "." + (today && today.name !== fav ? " Want to try today's special, the " + today.name + ", too?" : "");
    }

    //recommend based on popularity
    const top = [...ALmenu].filter((m) => m.is_available).sort((a,b) => b.popularity - a.popularity)[0];
    if (!top) return "The menu is still loading, ask me again in a second.";
    return "Based on popular orders, we recommend our " + top.name + " (" + money(top.price) + ").";
};

// the items still on sale today
const onsale = (ALmenu) => ALmenu.filter((m) => m.is_available);

// "A, B and C"
const nicelist = (ALnames) => ALnames.length > 1 ? ALnames.slice(0,-1).join(", ") + " and " + ALnames[ALnames.length - 1] : ALnames[0];

// today's special is whichever item the admin marked as special
const special = (ALmenu) => {
    const item = onsale(ALmenu).find((m) => m.is_special);
    return item ? "Today's special is the " + item.name + " for " + money(item.price) + "." : "We don't have a special today, but everything on the menu is fresh!";
};

// vegetarian, vegan, gluten-free...: lists the matching items from the menu
const diet = (ALmenu,key,label) => {
    const ALnames = onsale(ALmenu).filter((m) => m[key]).sort((a,b) => b.popularity - a.popularity).slice(0,4).map((m) => m.name);
    return ALnames.length ? "Our " + label + " options: " + nicelist(ALnames) + "." : "Sorry, we have no " + label + " items on today's menu.";
};

// the dessert with the highest popularity
const topdessert = (ALmenu) => {
    const item = onsale(ALmenu).filter((m) => m.category_id === 4).sort((a,b) => b.popularity - a.popularity)[0];
    return item ? "Our " + item.name + " is our most popular dessert (" + money(item.price) + ")." : "No desserts are available right now.";
};

// returns today's hours in a friendly format
const hours = () => {
    const day = new Date().toLocaleDateString("en-US",{weekday: "long"});
    const h = cafe.hours.find((x) => x.day === day);
    return "Today (" + day + ") we're open " + prettytime(h.open) + " to " + prettytime(h.close) + ".";
};


// returns a reply based on the user's message, or a default if no match
export const getreply = (text,user,ALorders,ALmenu) => {
    const msg = text.toLowerCase();
    const match = ALanswers.find((a) => a.keywords.some((k) => msg.includes(k)));

    if (!match) return "Sorry, I'm still learning! Try asking about today's special, vegetarian or gluten-free options, or your last order.";
    if (!ALmenu.length && match.answer !== "HOURS" && match.answer !== "LAST_ORDER") return "The menu is still loading, ask me again in a second.";
    if (match.answer === "LAST_ORDER") return lastorder(user,ALorders);
    if (match.answer === "RECOMMEND") return recommend(user,ALorders,ALmenu);
    if (match.answer === "HOURS") return hours();
    if (match.answer === "SPECIAL") return special(ALmenu);
    if (match.answer === "VEGETARIAN") return diet(ALmenu,"is_vegetarian","vegetarian");
    if (match.answer === "VEGAN") return diet(ALmenu,"is_vegan","vegan") + " Every drink can be made with oat milk.";
    if (match.answer === "GLUTEN") return diet(ALmenu,"is_gluten_free","gluten-free");
    if (match.answer === "DESSERT") return topdessert(ALmenu);
    return match.answer;
};

// quick questions for the user to click on instead of typing
export const QUICK = [
    "What are today's specials?",
    "What vegetarian meals do you have?",
    "What do you recommend?",
    "Do you have gluten-free options?",
    "What is the most popular dessert?",
    "What did I order last time?"
];
