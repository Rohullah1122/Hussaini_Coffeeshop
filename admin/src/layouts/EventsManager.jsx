import {useState} from "react";
import EventForm from "../components/EventForm.jsx";
import {money} from "../js/helpers.js";
import "../styles/tables.css";


// the event packages customers can book on the Events page (events table)
const EventsManager = ({ALevents,ALreservations,saveevent,deleteevent}) => {
    const [editing,setediting] = useState(null);
    const [adding,setadding] = useState(false);
    const [deleting,setdeleting] = useState(null);


    // how many active bookings each package has
    const bookings = (id) => ALreservations.filter((r) => r.event_id === id && r.status !== "cancelled").length;


    return (
        <div className="pagewrap">
            <div className="pagetitle">
                <div>
                    <h1>Events</h1>
                    <p className="muted">{ALevents.length} packages · approve event bookings on the Reservations page</p>
                </div>
                <button className="btn" onClick={() => setadding(true)}>+ Add event</button>
            </div>

            <div className="panel tablewrap">
                <table>
                    <thead>
                        <tr><th>Event</th><th>Price / person</th><th>Guests</th><th>Menus</th><th>Bookings</th><th></th></tr>
                    </thead>
                    <tbody>
                        {ALevents.map((ev) =>
                            <tr key={ev.id}>
                                <td>
                                    <strong>{ev.name}</strong>
                                    <span className="sub">{ev.description}</span>
                                </td>
                                <td>{money(ev.price_per_person)}</td>
                                <td>{ev.min_guests}–{ev.max_guests}</td>
                                <td>{ev.menus.join(", ")}</td>
                                <td>{bookings(ev.id)}</td>
                                <td className="actions">
                                    {deleting === ev.id ?
                                        <>
                                            <button className="btn small danger" onClick={() => { deleteevent(ev.id); setdeleting(null); }}>Delete</button>
                                            <button className="btn small ghost" onClick={() => setdeleting(null)}>Keep</button>
                                        </>
                                        :
                                        <>
                                            <button className="btn small ghost" onClick={() => setediting(ev)}>Edit</button>
                                            <button className="btn small ghost dangertext" onClick={() => setdeleting(ev.id)}>Delete</button>
                                        </>
                                    }
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
                {ALevents.length === 0 && <p className="muted emptyrow">No event packages yet.</p>}
            </div>

            {(adding || editing) &&
                <EventForm event={editing} save={saveevent} close={() => { setadding(false); setediting(null); }} />
            }
        </div>
    );
};

export default EventsManager;
