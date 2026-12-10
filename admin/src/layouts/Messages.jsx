import {useState} from "react";
import {prettydatetime} from "../js/helpers.js";
import "../styles/tables.css";


// messages customers send from the Contact page (contact_messages table)
const Messages = ({ALmessages,markread,deletemessage}) => {
    const [filter,setfilter] = useState("all");
    const [sure,setsure] = useState(null); // id of the message waiting for "yes, delete"


    const ALsorted = [...ALmessages].sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    const ALshown = ALsorted.filter((m) => filter === "all" || (filter === "unread" ? !m.is_read : m.is_read));
    const unread = ALmessages.filter((m) => !m.is_read).length;


    return (
        <div className="pagewrap">
            <div className="pagetitle">
                <div>
                    <h1>Messages</h1>
                    <p className="muted">{ALmessages.length} messages · {unread} unread</p>
                </div>
            </div>

            <div className="toolbar">
                <div className="pills">
                    {["all","unread","read"].map((f) =>
                        <button key={f} className={filter === f ? "pill active" : "pill"} onClick={() => setfilter(f)}>{f}</button>
                    )}
                </div>
            </div>

            <div className="messagelist">
                {ALshown.map((m) =>
                    <article key={m.id} className={m.is_read ? "panel message" : "panel message unread"}>
                        <div className="reviewhead">
                            <div>
                                <strong>{m.name}</strong>
                                <a href={"mailto:" + m.email} className="muted small">{m.email}</a>
                            </div>
                            <span className={m.is_read ? "status completed" : "status pending"}>{m.is_read ? "read" : "new"}</span>
                        </div>

                        <p className="messagetext">{m.message}</p>

                        <div className="reviewfoot">
                            <span className="muted small">{prettydatetime(m.created_at)}</span>
                            <div className="messageactions">
                                {/* opens the admin's email app with the customer's address filled in */}
                                <a className="linkbtn" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Hussaini's Coffee")}`} onClick={() => !m.is_read && markread(m.id,true)}>Reply</a>
                                <button className="linkbtn" onClick={() => markread(m.id,!m.is_read)}>{m.is_read ? "Mark unread" : "Mark read"}</button>
                                {sure === m.id ?
                                    <>
                                        <button className="linkbtn dangertext" onClick={() => { deletemessage(m.id); setsure(null); }}>Yes, delete</button>
                                        <button className="linkbtn" onClick={() => setsure(null)}>Cancel</button>
                                    </>
                                    :
                                    <button className="linkbtn dangertext" onClick={() => setsure(m.id)}>Delete</button>
                                }
                            </div>
                        </div>
                    </article>
                )}
                {ALshown.length === 0 && <p className="muted">No messages here.</p>}
            </div>
        </div>
    );
};

export default Messages;
