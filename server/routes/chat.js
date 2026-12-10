import {Router} from "express";
import pool from "../db.js";
import {maybelogin} from "../middleware/auth.js";
import {filled,sendproblems} from "../middleware/check.js";


const router = Router();


// $5.95
const money = (n) => "$" + Number(n).toFixed(2);

// "A, B and C"
const nicelist = (ALnames) => ALnames.length > 1 ? ALnames.slice(0,-1).join(", ") + " and " + ALnames[ALnames.length - 1] : ALnames[0];

// "14:30:00" -> "2:30 PM"
const prettytime = (t) => {
    const [h,m] = String(t).split(":").map(Number);
    return (h % 12 || 12) + ":" + String(m).padStart(2,"0") + " " + (h < 12 ? "AM" : "PM");
};


// names of the available items that match a diet column, most popular first
const dietitems = async (column) => {
    const [rows] = await pool.query(
        `SELECT name FROM menu_items WHERE ${column} = TRUE AND is_available = TRUE ORDER BY popularity DESC LIMIT 4`
    );
    return rows.length ? nicelist(rows.map((r) => r.name)) : "not on today's menu, sorry";
};


// each {word} an answer can use, and how the server gets it from the database
const FILL = {
    special: async () => {
        const [rows] = await pool.query("SELECT name,price FROM menu_items WHERE is_special = TRUE AND is_available = TRUE");
        return rows.length ? "the " + rows[0].name + " for " + money(rows[0].price) : "not set yet, but everything on the menu is fresh";
    },

    dessert: async () => {
        const [rows] = await pool.query(
            "SELECT name,price FROM menu_items WHERE category_id = 4 AND is_available = TRUE ORDER BY popularity DESC LIMIT 1"
        );
        return rows.length ? rows[0].name + " (" + money(rows[0].price) + ")" : "sold out right now";
    },

    vegetarian: () => dietitems("is_vegetarian"),
    vegan: () => dietitems("is_vegan"),
    glutenfree: () => dietitems("is_gluten_free"),

    // logged in with past orders: the item they order most. otherwise: the most popular item
    reason: async (user) => await favorite(user) ? "your past orders" : "popular orders",
    recommend: async (user) => {
        const fav = await favorite(user);
        if (fav) return fav;
        const [rows] = await pool.query("SELECT name,price FROM menu_items WHERE is_available = TRUE ORDER BY popularity DESC LIMIT 1");
        return rows[0].name + " (" + money(rows[0].price) + ")";
    },

    lastorder: async (user) => {
        const [orders] = await pool.query("SELECT id FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",[user.id]);
        const [items] = await pool.query("SELECT item_name,quantity FROM order_items WHERE order_id = ?",[orders[0].id]);
        return nicelist(items.map((i) => (i.quantity > 1 ? i.quantity + " × " : "") + i.item_name));
    },

    day: async () => new Date().toLocaleDateString("en-US",{weekday: "long"}),
    hours: async () => {
        const [rows] = await pool.query("SELECT open_time,close_time FROM opening_hours WHERE day_of_week = ?",[new Date().getDay()]);
        return rows.length && rows[0].open_time ? prettytime(rows[0].open_time) + " to " + prettytime(rows[0].close_time) : "closed";
    }
};


// the item this customer has ordered most, or null
const favorite = async (user) => {
    if (!user) return null;
    const [rows] = await pool.query(
        `SELECT oi.item_name, SUM(oi.quantity) AS total
         FROM order_items oi JOIN orders o ON o.id = oi.order_id
         WHERE o.user_id = ? AND o.status <> 'cancelled'
         GROUP BY oi.item_name ORDER BY total DESC LIMIT 1`,
        [user.id]
    );
    return rows.length ? rows[0].item_name : null;
};


// does the message have this keyword as a word? ("hi" matches "hi there", not "which")
const hasword = (msg,keyword) => new RegExp("\\b" + keyword.trim().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(msg);


// chat: the quick question buttons (everyone)
router.get("/questions",async (req,res) => {
    const [rows] = await pool.query("SELECT question FROM chatbot_answers WHERE is_quick = TRUE ORDER BY id");
    res.json(rows.map((r) => r.question));
});


// chat: answer a customer's question (everyone, login is optional)
router.post("/",maybelogin,async (req,res) => {
    const {message} = req.body;

    const errors = {};
    if (!filled(message,1)) errors.message = "Please type a question.";
    if (sendproblems(res,errors)) return;

    // first row whose keywords are in the message
    const msg = message.toLowerCase();
    const [ALrows] = await pool.query("SELECT * FROM chatbot_answers ORDER BY id");
    const match = ALrows.find((row) => row.keywords.split(",").some((k) => k.trim() && hasword(msg,k)));

    if (!match) {
        return res.json({reply: "Sorry, I'm still learning! Try asking about today's special, vegetarian or gluten-free options, or your last order."});
    }

    // your last order needs to know who you are, and that you have ordered before
    if (match.answer.includes("{lastorder}")) {
        if (!req.user) return res.json({reply: "Log in and I can tell you what you ordered last time."});
        const [orders] = await pool.query("SELECT id FROM orders WHERE user_id = ? LIMIT 1",[req.user.id]);
        if (!orders.length) return res.json({reply: "You haven't ordered yet. Our Caramel Oat Latte is a great first pick!"});
    }

    // fill in every {word} from the database
    let reply = match.answer;
    for (const word of match.answer.match(/\{(\w+)\}/g) || []) {
        const key = word.slice(1,-1);
        if (FILL[key]) reply = reply.replace(word,await FILL[key](req.user));
    }

    res.json({reply});
});


export default router;
