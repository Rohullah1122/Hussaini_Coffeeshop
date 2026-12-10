import {useEffect,useState} from "react";
import {Routes,Route,Navigate} from "react-router-dom";
import {api,gettoken,settoken} from "./js/api.js";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./layouts/Login.jsx";
import Dashboard from "./layouts/Dashboard.jsx";
import MenuManager from "./layouts/MenuManager.jsx";
import Orders from "./layouts/Orders.jsx";
import Reservations from "./layouts/Reservations.jsx";
import Customers from "./layouts/Customers.jsx";
import Reviews from "./layouts/Reviews.jsx";
import Messages from "./layouts/Messages.jsx";
import EventsManager from "./layouts/EventsManager.jsx";


// MySQL sends times as "14:30:00", the pages use "14:30"
const fixbooking = (r) => ({...r,reservation_time: String(r.reservation_time).slice(0,5)});


const App = () => {
    const [admin,setadmin] = useState(null);
    const [ready,setready] = useState(!gettoken()); // false while the server checks a saved login
    const [ALmenu,setALmenu] = useState([]);
    const [ALorders,setALorders] = useState([]);
    const [ALreservations,setALreservations] = useState([]);
    const [ALusers,setALusers] = useState([]);
    const [ALreviews,setALreviews] = useState([]);
    const [ALmessages,setALmessages] = useState([]);
    const [ALevents,setALevents] = useState([]);
    const [problem,setproblem] = useState("");


    // still logged in from last time? the server checks the token
    useEffect(() => {
        if (!gettoken()) return;
        api("/auth/me")
            .then((user) => user.role === "admin" ? setadmin(user) : settoken(null))
            .catch(() => settoken(null))
            .finally(() => setready(true));
    },[]);


    // loads everything from the database (needs the admin token)
    const loadall = async () => {
        try {
            const [menu,orders,bookings,users,reviews,messages,events] = await Promise.all([
                api("/menu"),api("/orders"),api("/reservations"),api("/users"),api("/reviews"),api("/messages"),api("/events")
            ]);
            setALmenu(menu);
            setALorders(orders);
            setALreservations(bookings.map(fixbooking));
            setALusers(users);
            setALreviews(reviews);
            setALmessages(messages);
            setALevents(events);
        } catch (err) {
            setproblem(err.message);
        }
    };

    // after login: load the data, then check for new orders, bookings, reviews and messages every 15 seconds
    useEffect(() => {
        if (!admin) return;
        loadall();
        const timer = setInterval(() => {
            api("/orders").then(setALorders).catch(() => {});
            api("/reservations").then((ALrows) => setALreservations(ALrows.map(fixbooking))).catch(() => {});
            api("/messages").then(setALmessages).catch(() => {});
            api("/reviews").then(setALreviews).catch(() => {});
        },15000);
        return () => clearInterval(timer);
    },[admin]);


    // runs a change on the server and shows its error message if it fails
    const run = async (action) => {
        try {
            setproblem("");
            await action();
        } catch (err) {
            setproblem(err.message);
        }
    };


    /* login: same route as customers, but only admins get in */

    const login = async (email,password) => {
        try {
            const data = await api("/auth/login","POST",{email,password});
            if (data.user.role !== "admin") return "This account isn't an admin.";
            settoken(data.token);
            setadmin(data.user);
            return null;
        } catch (err) {
            return err.message;
        }
    };

    const logout = () => {
        settoken(null);
        setadmin(null);
    };


    /* menu */

    const savemenuitem = (item) => run(async () => {
        if (item.id) {
            // editing: the id goes in the URL
            const saved = await api(`/menu/${item.id}`,"PUT",item);
            // making it the special can change another item too, so load the menu again
            setALmenu(item.is_special ? await api("/menu") : ALmenu.map((m) => (m.id === saved.id ? saved : m)));
        } else {
            // new item: no id yet, the database makes one
            const saved = await api("/menu","POST",item);
            setALmenu(item.is_special ? await api("/menu") : [...ALmenu,saved]);
        }
    });

    const deletemenuitem = (id) => run(async () => {
        await api(`/menu/${id}`,"DELETE");
        setALmenu(ALmenu.filter((m) => m.id !== id));
    });

    const toggleavailable = (id) => run(async () => {
        const saved = await api(`/menu/${id}/available`,"PATCH");
        setALmenu(ALmenu.map((m) => (m.id === id ? saved : m)));
    });

    // only one item can be today's special, the server sends the whole menu back
    const setspecial = (id) => run(async () => setALmenu(await api(`/menu/${id}/special`,"PATCH")));


    /* orders, bookings, users, reviews */

    const setorderstatus = (id,status) => run(async () => {
        const saved = await api(`/orders/${id}/status`,"PATCH",{status});
        setALorders(ALorders.map((o) => (o.id === id ? saved : o)));
    });

    const setbookingstatus = (id,status) => run(async () => {
        const saved = fixbooking(await api(`/reservations/${id}/status`,"PATCH",{status}));
        setALreservations(ALreservations.map((r) => (r.id === id ? saved : r)));
    });

    const setuserrole = (id,role) => run(async () => {
        const saved = await api(`/users/${id}/role`,"PATCH",{role});
        setALusers(ALusers.map((u) => (u.id === id ? {...u,...saved} : u)));
    });

    const deleteuser = (id) => run(async () => {
        await api(`/users/${id}`,"DELETE");
        setALusers(ALusers.filter((u) => u.id !== id));
    });

    const deletereview = (id) => run(async () => {
        await api(`/reviews/${id}`,"DELETE");
        setALreviews(ALreviews.filter((r) => r.id !== id));
    });

    /* event packages */

    const saveevent = (ev) => run(async () => {
        if (ev.id) {
            const saved = await api(`/events/${ev.id}`,"PUT",ev);
            setALevents((ALold) => ALold.map((e) => (e.id === saved.id ? saved : e)));
        } else {
            const saved = await api("/events","POST",ev);
            setALevents((ALold) => [...ALold,saved]);
        }
    });

    // the server refuses if people have booked this package
    const deleteevent = (id) => run(async () => {
        await api(`/events/${id}`,"DELETE");
        setALevents((ALold) => ALold.filter((e) => e.id !== id));
    });


    /* contact messages */

    const markread = (id,is_read) => run(async () => {
        const saved = await api(`/messages/${id}`,"PATCH",{is_read});
        setALmessages((ALold) => ALold.map((m) => (m.id === id ? saved : m)));
    });

    const deletemessage = (id) => run(async () => {
        await api(`/messages/${id}`,"DELETE");
        setALmessages((ALold) => ALold.filter((m) => m.id !== id));
    });


    if (!ready) return <p className="muted">Loading...</p>;


    return (
        <Routes>
            <Route path="/login" element={<Login admin={admin} login={login} />} />

            <Route element={
                <ProtectedRoute admin={admin}>
                    <Layout admin={admin} logout={logout} refresh={loadall} problem={problem} ALorders={ALorders} ALreservations={ALreservations} ALmessages={ALmessages} />
                </ProtectedRoute>
            }>
                <Route path="/" element={<Dashboard ALorders={ALorders} ALreservations={ALreservations} ALmenu={ALmenu} ALreviews={ALreviews} />} />
                <Route path="/menu" element={<MenuManager ALmenu={ALmenu} savemenuitem={savemenuitem} deletemenuitem={deletemenuitem} toggleavailable={toggleavailable} setspecial={setspecial} />} />
                <Route path="/orders" element={<Orders ALorders={ALorders} setorderstatus={setorderstatus} />} />
                <Route path="/reservations" element={<Reservations ALreservations={ALreservations} setbookingstatus={setbookingstatus} />} />
                <Route path="/customers" element={<Customers ALusers={ALusers} ALorders={ALorders} setuserrole={setuserrole} deleteuser={deleteuser} />} />
                <Route path="/reviews" element={<Reviews ALreviews={ALreviews} deletereview={deletereview} />} />
                <Route path="/events" element={<EventsManager ALevents={ALevents} ALreservations={ALreservations} saveevent={saveevent} deleteevent={deleteevent} />} />
                <Route path="/messages" element={<Messages ALmessages={ALmessages} markread={markread} deletemessage={deletemessage} />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default App;
