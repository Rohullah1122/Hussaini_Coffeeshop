# Hussaini's Coffee Shop

Smart Restaurant Management System — Bow Valley College

A full-stack coffee shop web app. Customers can browse the menu, order food and drinks, book tables and events, and chat with a helper bot. Admins can manage the menu, orders, bookings, customers and reviews.

| Part | Built with | Folder |
|---|---|---|
| Assignment 1: Customer website | React + Vite | `client/` |
| Assignment 1: Admin website | React + Vite | `admin/` |
| Assignment 2: Backend API | Node.js + Express | `server/` |
| Assignment 2: Database | MySQL 8 | `database/` |

![Home page](screenshots/home.png)

## Team

| | Assignment 1 (React) | Assignment 2 (Backend) |
|---|---|---|
| **Rohullah Hussaini** | Customer website (`client/`) | Login and sessions (JWT), users, orders, reservations |
| **Mohammad Abu Hantash** | Admin website (`admin/`) | MySQL database, admin dashboard API, menu and events |

## Demo video

📹 **Assignment 2 video:** [Watch the demo (Teams recording)](https://bowvalley-my.sharepoint.com/...)

---

# Assignment 1 · React Frontend

## Customer Website (Rohullah Hussaini)

- **Menu:** Browse 4 categories, search by name, filter by diet or max price, and sort items.
- **Cart & Checkout:** Order for pickup or delivery (calculates GST and delivery fee automatically).
- **Order Tracker:** Live status updates (`pending` → `preparing` → `ready` → `delivered`).
- **Table Reservations:** Prevents double bookings and only allows times during open hours.
- **Event Booking:** Book space for birthdays, team meetings, or workshops.
- **Account:** View past orders, edit or cancel bookings, and save preferences.
- **AI Assistant:** Answers common shop questions and remembers your last order.

| Menu | Order Tracker | AI Assistant |
|---|---|---|
| ![Menu](screenshots/menu.png) | ![Order tracker](screenshots/order_tracker.png) | ![AI assistant](screenshots/chatbot.png) |

## Admin Website (Mohammad Abu Hantash)

- **Login:** Protected routes for admin access only.
- **Dashboard:** Overview of today's orders, weekly sales, sales chart, and popular items.
- **Menu Manager:** Add, edit, or delete items, mark things sold out, and set today's special.
- **Orders:** Search, filter, and update order statuses.
- **Reservations:** Approve, complete, or cancel table and event bookings.
- **Customers & Reviews:** View customer info and check reviews with basic keyword sentiment tags.

| Dashboard | Orders |
|---|---|
| ![Dashboard](screenshots/admin_dashboard.png) | ![Orders](screenshots/admin_orders.png) |
| **Menu** | **Reviews** |
| ![Menu manager](screenshots/admin_menu.png) | ![Reviews](screenshots/admin_reviews.png) |

**React concepts used:** components and props, `useState` and `useEffect` hooks, controlled forms with validation, conditional rendering, list rendering with `.map()`, and React Router for the pages.

---

# Assignment 2 · Node.js Backend + MySQL

A REST API built with **Node.js, Express and MySQL** that stores and manages all the shop's data: users, menu, orders, reservations, events, reviews and messages.

## What the backend does

| Requirement | How we did it |
|---|---|
| **User management** | Register, log in, view, edit and delete accounts. One `users` table with a `role` column: `customer` or `admin` |
| **Menu management** | Admins add, edit, delete and view items, mark them sold out, and set today's special |
| **Order management** | Customers place orders, add or remove items, change quantities, and track the status |
| **Reservation management** | Make, view, change and cancel table bookings |
| **Event management** | Book event packages (birthday, team meeting, workshop) with date, time, guests, menu and notes |
| **Authentication** | Login returns a **JWT token**. Passwords are hashed with **bcrypt** |
| **Authorization** | Customers can only see and change **their own** orders and bookings. Admin-only routes are protected |
| **Data validation** | Required fields, valid emails, prices, quantities (1 to 50), only available menu items, valid dates and times |
| **Reservation rules** | No past dates, only during opening hours, max 8 tables per time slot (**no double booking**), one event per day |
| **Session management** | The token stays valid for 7 days, so users don't have to log in again |
| **Admin dashboard API** | Orders today, weekly sales, orders per day, popular items, booking and review counts |
| **Error handling** | Every error returns `{"error": "message"}` with the right status: 400, 401, 403, 404 or 409 |

Order prices, tax and the delivery fee are always calculated by the server from the database, never taken from the browser. Saving an order uses a **transaction**: the order and all its items are saved together, or nothing is saved.

## Database (MySQL)

11 tables, created by `database/hussainis_coffee_mysql.sql`:

| Table | Holds |
|---|---|
| `users` | customers and admins, hashed password, preferences |
| `categories` | the 4 menu categories |
| `menu_items` | name, price, ingredients, diet info, sold out, today's special |
| `orders` | one row per order: customer, pickup or delivery, totals, status |
| `order_items` | the items in each order |
| `events` | event packages: price per person, min and max guests, menus |
| `reservations` | table and event bookings |
| `reviews` | customer reviews |
| `contact_messages` | messages from the Contact page |
| `chatbot_answers` | the chatbot's questions, keywords and answers |
| `cafe_settings` | shop info, tax rate, delivery fee, tables per time slot |
| `opening_hours` | open and close times for each day |

**Relationships:** all foreign keys are one-to-many (for example, one user has many orders, and one order has many order items). `order_items` is a junction table that turns the many-to-many between orders and menu items into two one-to-many relationships.

Some rules are enforced by MySQL itself: only one today's special, one event per day, and no double booking by the same person (`UNIQUE` keys), plus `CHECK` rules for prices, ratings, statuses and guest counts.

## API routes

All routes start with `http://localhost:5000/api`. The full list with every route is in [`server/README.md`](server/README.md).

| Area | Routes |
|---|---|
| Auth | `POST /auth/register` · `POST /auth/login` · `GET /auth/me` |
| Menu | `GET /menu` · `GET /menu/:id` · `POST /menu` · `PUT /menu/:id` · `PATCH /menu/:id/available` · `PATCH /menu/:id/special` · `DELETE /menu/:id` |
| Orders | `POST /orders` · `GET /orders` · `GET /orders/:id` · `PUT /orders/:id/items` · `PATCH /orders/:id/cancel` · `PATCH /orders/:id/status` |
| Reservations | `GET /reservations/availability` · `POST /reservations` · `GET /reservations` · `GET /reservations/:id` · `PUT /reservations/:id` · `PATCH /reservations/:id/cancel` · `PATCH /reservations/:id/status` |
| Events | `GET /events` · `POST /events` · `PUT /events/:id` · `DELETE /events/:id` |
| Users | `GET /users` · `GET /users/:id` · `PUT /users/:id` · `DELETE /users/:id` · `PATCH /users/:id/role` |
| Reviews, messages | `GET/POST /reviews` · `DELETE /reviews/:id` · `POST /messages` · `GET /messages` · `PATCH /messages/:id` · `DELETE /messages/:id` |
| Shop info | `GET /cafe/info` · `GET /cafe/hours` · `GET /cafe/categories` |
| Dashboard | `GET /admin/stats` |
| Chatbot | `GET /chat/questions` · `POST /chat` |

## Testing

Every route was tested in **Postman** against the MySQL database: create, read, update and delete for each part, plus the error cases (no token → 401, duplicate email → 409, double booking → 409, booking outside opening hours → 400).

---

# Course Project · Front end connected to the backend

The two React websites no longer save data in the browser. Every page now reads and saves through the Express API, so everything is stored in MySQL:

| Page | What it does with the API |
|---|---|
| **Login / Register** (both sites) | `POST /auth/login`, `POST /auth/register`. The JWT token is saved in the browser and sent with every request. `GET /auth/me` keeps you logged in after a refresh |
| **Menu, home page** | `GET /menu` |
| **Cart → checkout** | `POST /orders`. Only the item ids and quantities are sent; the server works out the prices and total |
| **Order tracker** | `GET /orders/:id` every 10 seconds, so a status the admin changes shows up by itself |
| **Book a table** | `GET /reservations/availability` shows free tables per time, `POST /reservations` books |
| **Events** | `GET /events`, `POST /reservations` |
| **My account** | `GET /orders`, `GET /reservations`, cancel or change a booking, save preferences with `PUT /users/:id` |
| **Reviews** | Under each delivered order in My Account, customers pick 1–5 stars and write a comment: `POST /reviews`. The admin's sentiment analysis and dashboard use these |
| **AI assistant (chatbot)** | The questions and answers are stored in the `chatbot_answers` table. React sends the question to `POST /chat`; the server finds the row whose keywords match and fills in the `{words}` from the database: `{special}` is the item the admin starred, `{vegetarian}` and `{glutenfree}` list matching menu items, and `{lastorder}` uses the customer's last order (from their login token). The quick question buttons come from `GET /chat/questions` |
| **Contact** | `POST /messages` saves the customer's message |
| **Admin → Events** | Add, edit and delete event packages (name, price per person, guest range, menu choices): `POST/PUT/DELETE /events`. A package with bookings can't be deleted |
| **Admin → Messages** | `GET /messages` lists them newest first with an unread badge in the sidebar, `PATCH /messages/:id` marks read or unread, `DELETE /messages/:id` deletes, and Reply opens your email app |
| **Admin** | Loads menu, orders, bookings, customers and reviews from the API, and every button (add/edit/delete item, sold out, special, order status, approve booking, role, delete) calls it. New orders and bookings appear every 15 seconds |

**Payment** is simulated, as the project allows. At checkout the customer picks "Pay at pickup" or "Pay online (simulated)". Paying online opens a card screen (`client/src/components/CardPayment.jsx`) that checks the card with regex patterns before the order is placed:
- card number: Visa `^4\d{12}(\d{3})?$`, Mastercard `^(5[1-5]\d{14}|2(22[1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720)\d{12})$`, Amex `^3[47]\d{13}$`, plus the Luhn check digit (catches a mistyped digit)
- expiry `^(0[1-9]|1[0-2])\/(\d{2})$` and not in the past, CVV `^\d{3}$` (Amex `^\d{4}$`), name on card: letters only
- the card number and CVV never leave the browser: only "Paid online · Visa •••• 4242" is saved with the order. Test card: `4242 4242 4242 4242`, any future date, any 3-digit CVV

Only the cart stays in the browser until the order is placed. The API address is set in `client/src/js/api.js` and `admin/src/js/api.js` (default `http://localhost:5000/api`, or set `VITE_API_URL`).

## Bonus: multi-language (English, French, Persian)

The customer website has a language switch in the navbar: **EN · FR · فا**. The choice is remembered in the browser.

- Every text on the customer pages comes from `client/src/data/lang/en.json`, `fr.json` or `fa.json` (the same keys in each file).
- `client/src/js/lang.jsx` shares the chosen language through React Context. Each page calls `t("cart.title")` to get its text, with `{words}` filled in, e.g. `t("order.number",{id: 5})`.
- **Persian is written right to left**: the whole page flips (`<html dir="rtl">`) and uses the Vazirmatn font. Dates follow the language too.
- What stays in English: menu item names and descriptions and the chatbot's replies (they come from the database), and the admin website (staff only). The chatbot's quick question buttons are translated, but send the English question the database knows.

---

# How to run it

You need **Node.js** and **MySQL 8**.

**1. Create the database.** Open the MySQL 8.0 Command Line Client and run (use your own path):
```
source C:/websites/Hussaini_Coffeeshop/database/hussainis_coffee_mysql.sql
```

**2. Start the backend:**
```bash
cd server
npm install
```
Copy `server/.env.example` to `server/.env` and fill in your MySQL root password and a `JWT_SECRET`. Then:
```bash
npm run dev
```
The API runs on http://localhost:5000.

**3. Start the websites** (one terminal each):
```bash
# Customer website
cd client
npm install
npm run dev
```
```bash
# Admin website
cd admin
npm install
npm run dev
```
Keep the backend running, then open http://localhost:5173 for the customer website and http://localhost:5173/admin for the admin.

**Demo logins:** `admin@hussainis.com` / `admin123` (admin) · `demo@hussainis.com` / `demo123` (customer)

## Project structure

```
Hussaini_Coffeeshop/
├── client/        Assignment 1: customer website (React)
├── admin/         Assignment 1: admin website (React)
├── server/        Assignment 2: backend API (Node.js + Express)
│   ├── index.js           starts Express, connects the routes, error handler
│   ├── db.js              MySQL connection (mysql2)
│   ├── middleware/        login checks (auth.js) and validation helpers (check.js)
│   └── routes/            one file per part of the API
├── database/      Assignment 2: MySQL tables and sample data
└── screenshots/   pictures used in this README
```
