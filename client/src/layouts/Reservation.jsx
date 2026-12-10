import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import cafe from "../data/cafe.json";
import {api} from "../js/api.js";
import {adddays,hoursfor,prettydate,prettytime,timeslots,today} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";
import "../styles/reservation.css";


const Reservation = ({user,addreservation}) => {
    const {t,locale} = uselang();
    const [form,setform] = useState({
        full_name: user ? user.full_name : "",
        email: user ? user.email : "",
        phone: user ? user.phone || "" : "",
        reservation_date: today(),
        reservation_time: "",
        guests: 2,
        notes: ""
    });
    const [errors,seterrors] = useState({});
    const [booked,setbooked] = useState(null);
    const [free,setfree] = useState({});
    const [sending,setsending] = useState(false);


    const set = (key) => (e) => setform({...form,[key]: e.target.value});


    // free tables for each time slot of the chosen day, e.g. {"09:00": 8,"09:30": 6}, asked from the server
    const tablesleft = (time) => free[time] ?? cafe.tables;

    const now = new Date();
    const nowtime = String(now.getHours()).padStart(2,"0") + ":" + String(now.getMinutes()).padStart(2,"0");
    const ALslots = timeslots(form.reservation_date).filter((slot) => form.reservation_date !== today() || slot > nowtime);

    useEffect(() => {
        const ALtimes = timeslots(form.reservation_date);
        Promise.all(ALtimes.map((slot) => api(`/reservations/availability?date=${form.reservation_date}&time=${slot}`)))
            .then((ALrows) => setfree(Object.fromEntries(ALrows.map((r) => [r.time,r.tablesleft]))))
            .catch(() => setfree({}));
    },[form.reservation_date]);


    const book = async (e) => {
        e.preventDefault();

        const ALerrors = {};
        const guests = Number(form.guests);

        if (form.full_name.trim().length < 2) ALerrors.full_name = t("err.name");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) ALerrors.email = t("err.email");
        if (!/^[0-9()+\-\s]{10,}$/.test(form.phone.trim())) ALerrors.phone = t("err.phone");
        if (!form.reservation_date || form.reservation_date < today()) ALerrors.reservation_date = t("err.date");
        else if (!hoursfor(form.reservation_date)) ALerrors.reservation_date = t("err.closed");
        if (!form.reservation_time) ALerrors.reservation_time = t("res.err.time");
        else if (!ALslots.includes(form.reservation_time)) ALerrors.reservation_time = t("res.err.outside");
        else if (tablesleft(form.reservation_time) < 1) ALerrors.reservation_time = t("res.err.full");
        if (!guests || guests < 1 || guests > cafe.max_table_guests) ALerrors.guests = t("res.err.guests",{max: cafe.max_table_guests});

        seterrors(ALerrors);
        if (Object.keys(ALerrors).length) return;

        // the server checks the rules again (open hours, free tables, double booking)
        setsending(true);
        try {
            setbooked(await addreservation({
                booking_type: "table",
                full_name: form.full_name.trim(),
                email: form.email.trim().toLowerCase(),
                phone: form.phone.trim(),
                reservation_date: form.reservation_date,
                reservation_time: form.reservation_time,
                guests,
                notes: form.notes.trim()
            }));
        } catch (err) {
            seterrors({reservation_time: err.message});
        }
        setsending(false);
    };


    if (booked) {
        return (
            <section className="container section narrow">
                <div className="card confirm">
                    <div className="checkmark" aria-hidden="true">✓</div>
                    <span className="eyebrow">{t("res.number",{id: booked.id})}</span>
                    <h1>{t("res.done")}</h1>
                    <p className="muted">
                        {t("res.summary",{guests: t(booked.guests === 1 ? "res.guest" : "res.guests",{count: booked.guests}),date: prettydate(booked.reservation_date,locale),time: prettytime(booked.reservation_time)})}{" "}
                        {t("res.confirmnote",{email: booked.email})}
                    </p>
                    <div className="buttons center">
                        <button className="btn outline" onClick={() => setbooked(null)}>{t("res.another")}</button>
                        <Link to="/account" className="btn">{t("res.mine")}</Link>
                    </div>
                </div>
            </section>
        );
    }


    return (
        <section className="container section">
            <div className="pagehead">
                <span className="eyebrow">{t("nav.reservations")}</span>
                <h1>{t("common.booktable")}</h1>
                <p className="muted">{t("res.intro",{max: cafe.max_table_guests})} <Link to="/events">{t("res.bookevent")}</Link></p>
            </div>

            <form className="card bookform" onSubmit={book} noValidate>
                <div className="formgrid">
                    <label className="field">{t("form.date")}
                        <input type="date" min={today()} max={adddays(today(),60)} value={form.reservation_date}
                            onChange={(e) => setform({...form,reservation_date: e.target.value,reservation_time: ""})} />
                        {errors.reservation_date && <span className="error">{errors.reservation_date}</span>}
                    </label>

                    <label className="field">{t("form.guests")}
                        <input type="number" min="1" max={cafe.max_table_guests} value={form.guests} onChange={set("guests")} />
                        {errors.guests && <span className="error">{errors.guests}</span>}
                    </label>
                </div>

                <fieldset className="field slots">
                    <legend>{t("form.time")}</legend>
                    {ALslots.length === 0 && <p className="muted">{t("res.notimes")}</p>}
                    <div className="slotgrid">
                        {ALslots.map((slot) => {
                            const left = tablesleft(slot);
                            return (
                                <button type="button" key={slot} disabled={left < 1}
                                    className={form.reservation_time === slot ? "slot active" : "slot"}
                                    onClick={() => setform({...form,reservation_time: slot})}
                                    aria-pressed={form.reservation_time === slot}>
                                    {prettytime(slot)}
                                    {left < 1 && <small>{t("res.fullslot")}</small>}
                                </button>
                            );
                        })}
                    </div>
                    {errors.reservation_time && <span className="error">{errors.reservation_time}</span>}
                </fieldset>

                <div className="formgrid">
                    <label className="field">{t("form.name")}
                        <input value={form.full_name} onChange={set("full_name")} autoComplete="name" />
                        {errors.full_name && <span className="error">{errors.full_name}</span>}
                    </label>
                    <label className="field">{t("form.email")}
                        <input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
                        {errors.email && <span className="error">{errors.email}</span>}
                    </label>
                    <label className="field">{t("form.phone")}
                        <input value={form.phone} onChange={set("phone")} autoComplete="tel" />
                        {errors.phone && <span className="error">{errors.phone}</span>}
                    </label>
                </div>

                <label className="field">{t("form.notes")}
                    <textarea rows="2" value={form.notes} onChange={set("notes")} placeholder={t("res.notesph")} />
                </label>

                <button className="btn" disabled={sending}>{sending ? t("common.sending") : t("res.request")}</button>
            </form>
        </section>
    );
};

export default Reservation;
