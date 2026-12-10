import {useState} from "react";
import {Link,Navigate} from "react-router-dom";
import cafe from "../data/cafe.json";
import {money,prettydate,prettytime,steplabel,timeslots,today} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";
import "../styles/account.css";

// edit a booking form
const EditBooking = ({booking,ALevents,changereservation,close}) => {
    const [form,setform] = useState({
        reservation_date: booking.reservation_date,
        reservation_time: booking.reservation_time,
        guests: booking.guests
    });
    const [error,seterror] = useState("");
    const {t} = uselang();

    const ALslots = timeslots(form.reservation_date);
    const event = ALevents.find((e) => e.id === booking.event_id);


    // save the changes to the booking, validating first
    const save = async (e) => {
        e.preventDefault();
        const guests = Number(form.guests);
        const min = event ? event.min_guests : 1;
        const max = event ? event.max_guests : cafe.max_table_guests;

        if (form.reservation_date < today()) return seterror(t("err.date"));
        if (!ALslots.includes(form.reservation_time)) return seterror(t("acc.err.time"));
        if (guests < min || guests > max) return seterror(t("acc.err.guests",{min,max}));

        // the server checks free tables and the event room again
        try {
            await changereservation(booking.id,{...form,guests});
            close();
        } catch (err) {
            seterror(err.message);
        }
    };

//returning booking form with date, time and guests fields, and save/cancel buttons
    return (
        <form className="editbooking" onSubmit={save} noValidate>
            <input type="date" min={today()} value={form.reservation_date} onChange={(e) => setform({...form,reservation_date: e.target.value})} aria-label={t("form.date")} />
            <select value={form.reservation_time} onChange={(e) => setform({...form,reservation_time: e.target.value})} aria-label={t("form.time")}>
                <option value="">{t("form.time")}</option>
                {ALslots.map((slot) => <option key={slot} value={slot}>{prettytime(slot)}</option>)}
            </select>
            <input type="number" value={form.guests} onChange={(e) => setform({...form,guests: e.target.value})} aria-label={t("form.guests")} />
            <button className="btn small">{t("acc.save")}</button>
            <button type="button" className="btn small outline" onClick={close}>{t("common.cancel")}</button>
            {error && <p className="error">{error}</p>}
        </form>
    );
};


// star rating and comment for a delivered order, saved in the reviews table
const ReviewForm = ({addreview,done,close}) => {
    const [rating,setrating] = useState(5);
    const [comment,setcomment] = useState("");
    const [error,seterror] = useState("");
    const {t} = uselang();

    const send = async (e) => {
        e.preventDefault();
        if (comment.trim().length < 5) return seterror(t("acc.err.comment"));
        try {
            await addreview(rating,comment.trim());
            done();
        } catch (err) {
            seterror(err.message);
        }
    };

    return (
        <form className="reviewform" onSubmit={send} noValidate>
            <div className="starpicker" role="radiogroup" aria-label={t("acc.rating")}>
                {[1,2,3,4,5].map((n) =>
                    <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={t("acc.stars",{count: n})}
                        className={n <= rating ? "star on" : "star"} onClick={() => setrating(n)}>★</button>
                )}
            </div>
            <textarea rows="2" value={comment} onChange={(e) => setcomment(e.target.value)} placeholder={t("acc.reviewph")} aria-label={t("acc.reviewph")} />
            <div className="buttons">
                <button className="btn small">{t("acc.sendreview")}</button>
                <button type="button" className="btn small outline" onClick={close}>{t("common.cancel")}</button>
            </div>
            {error && <p className="error">{error}</p>}
        </form>
    );
};


// account page with tabs for orders, bookings and preferences
const Account = ({user,ALmenu,ALevents,ALorders,ALreservations,cancelorder,changereservation,cancelreservation,updateuser,addreview,logout}) => {
    const [tab,settab] = useState("orders");
    const [editing,setediting] = useState(null);
    const [prefs,setprefs] = useState(user ? {favorite: "",milk: "Regular milk",...user.preferences} : {});
    const [saved,setsaved] = useState(false);
    const [problem,setproblem] = useState("");
    const [reviewing,setreviewing] = useState(null); // order id with the review form open
    const [reviewed,setreviewed] = useState([]); // orders reviewed on this visit
    const {t,locale} = uselang();


    if (!user) return <Navigate to="/login" replace />;


    // the server only sends this user's own orders and bookings
    const ALmyorders = [...ALorders].sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    const ALmybookings = [...ALreservations]
        .sort((a,b) => (a.reservation_date + a.reservation_time).localeCompare(b.reservation_date + b.reservation_time));

    const savepreferences = async (e) => {
        e.preventDefault();
        try {
            await updateuser({preferences: prefs});
            setsaved(true);
            setTimeout(() => setsaved(false),2000);
        } catch (err) {
            setproblem(err.message);
        }
    };

    // shows the server's message if cancelling didn't work
    const tryit = (action) => action().catch((err) => setproblem(err.message));


    return (
        <section className="container section">
            <div className="accounthead">
                <div>
                    <span className="eyebrow">{t("footer.account")}</span>
                    <h1>{t("acc.hi",{name: user.full_name.split(" ")[0]})}</h1>
                    <p className="muted">{user.email}</p>
                </div>
                <button className="btn outline" onClick={logout}>{t("acc.logout")}</button>
            </div>

            {problem && <p className="error">{problem}</p>}

            <div className="tabs" role="tablist">
                {[["orders",t("acc.orders",{count: ALmyorders.length})],["bookings",t("acc.bookings",{count: ALmybookings.length})],["preferences",t("acc.prefs")]].map(([key,label]) =>
                    <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? "tab active" : "tab"} onClick={() => settab(key)}>{label}</button>
                )}
            </div>

            {tab === "orders" &&
                <div className="list">
                    {ALmyorders.length === 0 && <div className="card empty"><p className="muted">{t("acc.noorders")}</p><Link to="/menu" className="btn">{t("common.ordernow")}</Link></div>}
                    {ALmyorders.map((o) => {
                        const status = o.status;
                        return (
                            <article key={o.id} className="card row">
                                <div>
                                    <h3>{t("order.number",{id: o.id})} <span className={"status " + status.replace(/ /g,"")}>{t("status." + steplabel(status,o.order_type))}</span></h3>
                                    <p className="muted">{new Date(o.created_at).toLocaleString(locale,{dateStyle: "medium",timeStyle: "short"})} · {t("type." + o.order_type)}</p>
                                    <p>{o.items.map((i) => i.quantity + " × " + i.item_name).join(", ")}</p>
                                    {reviewing === o.id &&
                                        <ReviewForm addreview={addreview} close={() => setreviewing(null)}
                                            done={() => { setreviewed([...reviewed,o.id]); setreviewing(null); }} />
                                    }
                                    {reviewed.includes(o.id) && <p className="success">{t("acc.thanks")}</p>}
                                </div>
                                <div className="rowside">
                                    <strong>{money(o.total)}</strong>
                                    <Link to={"/order/" + o.id} className="linkbtn">{t("acc.track")}</Link>
                                    {status === "pending" && <button className="linkbtn danger" onClick={() => tryit(() => cancelorder(o.id))}>{t("common.cancel")}</button>}
                                    {status === "delivered" && reviewing !== o.id && !reviewed.includes(o.id) &&
                                        <button className="linkbtn" onClick={() => setreviewing(o.id)}>{t("acc.review")}</button>
                                    }
                                </div>
                            </article>
                        );
                    })}
                </div>
            }

            {tab === "bookings" &&
                <div className="list">
                    {ALmybookings.length === 0 &&
                        <div className="card empty">
                            <p className="muted">{t("acc.nobookings")}</p>
                            <div className="buttons center"><Link to="/reservation" className="btn">{t("common.booktable")}</Link><Link to="/events" className="btn outline">{t("common.planevent")}</Link></div>
                        </div>
                    }
                    {ALmybookings.map((r) => {
                        const past = r.reservation_date < today();
                        return (
                            <article key={r.id} className="card row">
                                <div>
                                    <h3>{r.booking_type === "event" ? r.event_type : t("acc.table")} <span className={"status " + r.status}>{t("status." + r.status)}</span></h3>
                                    <p className="muted">{t("acc.bookline",{date: prettydate(r.reservation_date,locale),time: prettytime(r.reservation_time),guests: r.guests})}{r.menu ? " · " + r.menu : ""}</p>
                                    {editing === r.id &&
                                        <EditBooking booking={r} ALevents={ALevents} changereservation={changereservation} close={() => setediting(null)} />
                                    }
                                </div>
                                {!past && r.status !== "cancelled" && editing !== r.id &&
                                    <div className="rowside">
                                        {r.estimated_total && <strong>{money(r.estimated_total)}</strong>}
                                        <button className="linkbtn" onClick={() => setediting(r.id)}>{t("acc.change")}</button>
                                        <button className="linkbtn danger" onClick={() => tryit(() => cancelreservation(r.id))}>{t("common.cancel")}</button>
                                    </div>
                                }
                            </article>
                        );
                    })}
                </div>
            }

            {tab === "preferences" &&
                <form className="card prefs" onSubmit={savepreferences}>
                    <label className="field">{t("acc.favorite")}
                        <select value={prefs.favorite} onChange={(e) => setprefs({...prefs,favorite: e.target.value})}>
                            <option value="">{t("acc.nofavorite")}</option>
                            {ALmenu.filter((m) => m.category_id === 1).map((m) => <option key={m.id}>{m.name}</option>)}
                        </select>
                    </label>
                    <label className="field">{t("acc.milk")}
                        <select value={prefs.milk} onChange={(e) => setprefs({...prefs,milk: e.target.value})}>
                            {["Regular milk","Oat milk","Almond milk","Soy milk","No milk"].map((m) => <option key={m} value={m}>{t("milk." + m)}</option>)}
                        </select>
                    </label>
                    {saved && <p className="success">{t("acc.saved")}</p>}
                    <button className="btn">{t("acc.saveprefs")}</button>
                </form>
            }
        </section>
    );
};

export default Account;
