import {useState} from "react";
import "../styles/forms.css";


const blank = {name: "",description: "",price_per_person: "",min_guests: 10,max_guests: 30,menus: []};


// add or edit an event package (birthday party, corporate gathering...)
const EventForm = ({event,save,close}) => {
    // the menu choices are typed one per line
    const [form,setform] = useState(event ? {...event,menus: event.menus.join("\n")} : {...blank,menus: ""});
    const [errors,seterrors] = useState({});


    const set = (key) => (e) => setform({...form,[key]: e.target.value});


    const submit = (e) => {
        e.preventDefault();

        const ALmenus = form.menus.split("\n").map((m) => m.trim()).filter(Boolean);
        const price = Number(form.price_per_person);
        const min = Number(form.min_guests);
        const max = Number(form.max_guests);

        const ALerrors = {};
        if (form.name.trim().length < 2) ALerrors.name = "Name is required.";
        if (!price || price <= 0 || price > 500) ALerrors.price_per_person = "Enter a price between $0.01 and $500.";
        if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1) ALerrors.guests = "Enter whole numbers for guests.";
        else if (min > max) ALerrors.guests = "Minimum can't be more than maximum.";
        if (!ALmenus.length) ALerrors.menus = "Add at least one menu choice.";

        seterrors(ALerrors);
        if (Object.keys(ALerrors).length) return;

        save({
            ...form,
            name: form.name.trim(),
            description: form.description.trim(),
            price_per_person: +price.toFixed(2),
            min_guests: min,
            max_guests: max,
            menus: ALmenus
        });
        close();
    };


    return (
        <div className="overlay" onClick={close}>
            <form className="modal" onSubmit={submit} onClick={(e) => e.stopPropagation()} noValidate>
                <h2>{event ? "Edit " + event.name : "Add an event package"}</h2>

                <div className="formgrid">
                    <label className="field">Name
                        <input value={form.name} onChange={set("name")} placeholder="Birthday Party" autoFocus />
                        {errors.name && <span className="error">{errors.name}</span>}
                    </label>
                    <label className="field">Price per person ($)
                        <input type="number" step="0.01" min="0" value={form.price_per_person} onChange={set("price_per_person")} />
                        {errors.price_per_person && <span className="error">{errors.price_per_person}</span>}
                    </label>
                    <label className="field">Min guests
                        <input type="number" min="1" value={form.min_guests} onChange={set("min_guests")} />
                    </label>
                    <label className="field">Max guests
                        <input type="number" min="1" value={form.max_guests} onChange={set("max_guests")} />
                        {errors.guests && <span className="error">{errors.guests}</span>}
                    </label>
                </div>

                <label className="field">Description
                    <textarea rows="2" value={form.description} onChange={set("description")} />
                </label>

                <label className="field">Menu choices (one per line)
                    <textarea rows="4" value={form.menus} onChange={set("menus")} placeholder={"Coffee & Pastries\nBrunch Buffet"} />
                    {errors.menus && <span className="error">{errors.menus}</span>}
                </label>

                <div className="modalbuttons">
                    <button type="button" className="btn ghost" onClick={close}>Cancel</button>
                    <button className="btn">{event ? "Save changes" : "Add event"}</button>
                </div>
            </form>
        </div>
    );
};

export default EventForm;
