// Saves small things in the browser (localStorage), like the cart.
// Everything else (menu, orders, bookings, users) now comes from the server, see api.js
const prefix = "hussainis_";


// change this number when what we save changes, so old saved data is cleared once
const VERSION = 3;


export const loaddata = (key,fallback) => {
    try {
        const saved = localStorage.getItem(prefix + key);
        return saved ? JSON.parse(saved) : fallback;
    } catch {
        return fallback;
    }
};


export const savedata = (key,value) => {
    try {
        localStorage.setItem(prefix + key,JSON.stringify(value));
    } catch {
        // storage is full or blocked, the app keeps working without saving
    }
};


// clears the old Assignment 1 data (orders, users...) that was saved in the browser
export const checkversion = () => {
    try {
        if (loaddata("version",0) === VERSION) return;
        Object.keys(localStorage).filter((k) => k.startsWith(prefix)).forEach((k) => localStorage.removeItem(k));
        savedata("version",VERSION);
    } catch {
        // storage is blocked
    }
};
