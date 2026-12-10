import {useState} from "react";
import cafe from "../data/cafe.json";
import {api} from "../js/api.js";
import {prettytime} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";
import "../styles/mainpage.css";


const Contact = () => {
    const [form,setform] = useState({name: "",email: "",message: ""});
    const [errors,seterrors] = useState({});
    const [sent,setsent] = useState(false);
    const {t} = uselang();


    const set = (key) => (e) => setform({...form,[key]: e.target.value});


    const send = async (e) => {
        e.preventDefault();

        const ALerrors = {};
        if (form.name.trim().length < 2) ALerrors.name = t("err.name");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) ALerrors.email = t("err.email");
        if (form.message.trim().length < 5) ALerrors.message = t("contact.err.message");

        seterrors(ALerrors);
        if (Object.keys(ALerrors).length) return;

        // saved in the contact_messages table
        try {
            await api("/messages","POST",form);
        } catch (err) {
            return seterrors({message: err.message});
        }

        setform({name: "",email: "",message: ""});
        setsent(true);
    };


    return (
        <section className="container section">
            <div className="pagehead">
                <span className="eyebrow">{t("nav.contact")}</span>
                <h1>{t("contact.title")}</h1>
            </div>

            <div className="contactgrid">
                <div className="card">
                    <h2>{t("footer.visit")}</h2>
                    <p>{cafe.address}</p>
                    <p><a href={"tel:" + cafe.phone.replace(/[^0-9]/g,"")}>{cafe.phone}</a></p>
                    <p><a href={"mailto:" + cafe.email}>{cafe.email}</a></p>

                    <h3>{t("contact.hours")}</h3>
                    <ul className="hourslist">
                        {cafe.hours.map((h) =>
                            <li key={h.day}><span>{t("day." + h.day)}</span><span>{prettytime(h.open)} – {prettytime(h.close)}</span></li>
                        )}
                    </ul>
                </div>

                <form className="card" onSubmit={send} noValidate>
                    <h2>{t("contact.send")}</h2>

                    <label className="field">{t("form.name")}
                        <input value={form.name} onChange={set("name")} autoComplete="name" />
                        {errors.name && <span className="error">{errors.name}</span>}
                    </label>
                    <label className="field">{t("form.email")}
                        <input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
                        {errors.email && <span className="error">{errors.email}</span>}
                    </label>
                    <label className="field">{t("contact.message")}
                        <textarea rows="4" value={form.message} onChange={set("message")} />
                        {errors.message && <span className="error">{errors.message}</span>}
                    </label>

                    {sent && <p className="success">{t("contact.thanks")}</p>}
                    <button className="btn">{t("contact.button")}</button>
                </form>
            </div>
        </section>
    );
};

export default Contact;
