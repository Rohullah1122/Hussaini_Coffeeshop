import {useEffect,useState} from "react";
import {Routes,Route,Link,useLocation} from "react-router-dom";
import {loaddata,savedata} from "./js/storage.js";
import {api,gettoken,settoken} from "./js/api.js";
import {uselang} from "./js/lang.jsx";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ChatBot from "./components/ChatBot.jsx";
import MainPage from "./layouts/MainPage.jsx";
import Menu from "./layouts/Menu.jsx";
import Cart from "./layouts/Cart.jsx";
import OrderConfirm from "./layouts/OrderConfirm.jsx";
import Reservation from "./layouts/Reservation.jsx";
import Events from "./layouts/Events.jsx";
import About from "./layouts/About.jsx";
import Contact from "./layouts/Contact.jsx";
import Login from "./layouts/Login.jsx";
import Register from "./layouts/Register.jsx";
import Account from "./layouts/Account.jsx";


// MySQL sends times as "14:30:00", the pages use "14:30"
const fixbooking = (r) => ({...r,reservation_time: String(r.reservation_time).slice(0,5)});


const App = () => {
    const [user,setuser] = useState(null);
    const [ALcart,setALcart] = useState(() => loaddata("cart",[]));
    const [ALorders,setALorders] = useState([]);
    const [ALreservations,setALreservations] = useState([]);
    const [ALmenu,setALmenu] = useState([]);
    const [ALevents,setALevents] = useState([]);
    const [problem,setproblem] = useState("");
    const [ready,setready] = useState(!gettoken()); // false while the server checks a saved login

    const location = useLocation();
    const {t} = uselang();


    // the cart stays in the browser until the order is placed
    useEffect(() => { savedata("cart",ALcart); },[ALcart]);

    // menu and event packages come from the database
    useEffect(() => {
        api("/menu").then(setALmenu).catch((err) => setproblem(err.message));
        api("/events").then(setALevents).catch(() => {});

        // still logged in from last time? ask the server who the token belongs to
        if (gettoken()) {
            api("/auth/me").then(setuser).catch(() => settoken(null)).finally(() => setready(true));
        }
    },[]);

    // the logged-in user's orders and bookings, loaded again on every page so admin changes show up
    useEffect(() => {
        if (!user) return;
        api("/orders").then(setALorders).catch(() => {});
        api("/reservations").then((ALrows) => setALreservations(ALrows.map(fixbooking))).catch(() => {});
    },[user,location.pathname]);

    useEffect(() => { window.scrollTo(0,0); },[location.pathname]);


    /* cart */

    const addtocart = (item) => {
        const found = ALcart.find((c) => c.id === item.id);
        if (found) {
            setALcart(ALcart.map((c) => (c.id === item.id ? {...c,quantity: c.quantity + 1} : c)));
        } else {
            setALcart([...ALcart,{id: item.id,name: item.name,price: item.price,category_id: item.category_id,quantity: 1}]);
        }
    };

    const changeqty = (id,quantity) => {
        if (quantity < 1) return removefromcart(id);
        setALcart(ALcart.map((c) => (c.id === id ? {...c,quantity: Math.min(quantity,20)} : c)));
    };

    const removefromcart = (id) => setALcart(ALcart.filter((c) => c.id !== id));


    /* orders: the server works out the prices and totals */

    const placeorder = async (details) => {
        const order = await api("/orders","POST",{
            ...details,
            items: ALcart.map((c) => ({menu_item_id: c.id,quantity: c.quantity}))
        });
        setALorders([order,...ALorders]);
        setALcart([]);
        return order.id;
    };

    const cancelorder = async (id) => {
        const order = await api(`/orders/${id}/cancel`,"PATCH");
        setALorders(ALorders.map((o) => (o.id === id ? order : o)));
    };


    /* reservations and events */

    const addreservation = async (data) => {
        const booking = fixbooking(await api("/reservations","POST",data));
        setALreservations([...ALreservations,booking]);
        return booking;
    };

    const changereservation = async (id,changes) => {
        const booking = fixbooking(await api(`/reservations/${id}`,"PUT",changes));
        setALreservations(ALreservations.map((r) => (r.id === id ? booking : r)));
    };

    const cancelreservation = async (id) => {
        const booking = fixbooking(await api(`/reservations/${id}/cancel`,"PATCH"));
        setALreservations(ALreservations.map((r) => (r.id === id ? booking : r)));
    };


    /* accounts: return an error message, or null when it worked */

    const login = async (email,password) => {
        try {
            const data = await api("/auth/login","POST",{email,password});
            settoken(data.token);
            setuser(data.user);
            return null;
        } catch (err) {
            return err.message;
        }
    };

    const register = async (data) => {
        try {
            const res = await api("/auth/register","POST",data);
            settoken(res.token);
            setuser(res.user);
            return null;
        } catch (err) {
            return err.message;
        }
    };

    // reviews go to the admin, where sentiment analysis sorts them
    const addreview = (rating,comment) => api("/reviews","POST",{rating,comment});

    const updateuser = async (changes) => setuser(await api(`/users/${user.id}`,"PUT",changes));

    const logout = () => {
        settoken(null);
        setuser(null);
        setALorders([]);
        setALreservations([]);
    };


    const cartcount = ALcart.reduce((sum,c) => sum + c.quantity,0);


    return (
        <div className="app">
            <Navbar cartcount={cartcount} user={user} />

            <main className="page">
                {problem && <p className="container error">{problem}</p>}
                <Routes>
                    <Route path="/" element={<MainPage ALmenu={ALmenu} addtocart={addtocart} />} />
                    <Route path="/menu" element={<Menu ALmenu={ALmenu} addtocart={addtocart} ALcart={ALcart} />} />
                    <Route path="/cart" element={<Cart ALcart={ALcart} user={user} changeqty={changeqty} removefromcart={removefromcart} placeorder={placeorder} />} />
                    <Route path="/order/:id" element={<OrderConfirm />} />
                    <Route path="/reservation" element={<Reservation user={user} addreservation={addreservation} />} />
                    <Route path="/events" element={<Events user={user} ALevents={ALevents} addreservation={addreservation} />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/login" element={<Login user={user} login={login} />} />
                    <Route path="/register" element={<Register user={user} register={register} />} />
                    <Route path="/account" element={!ready ? <p className="container section muted">{t("common.loading")}</p> : <Account user={user} ALmenu={ALmenu} ALevents={ALevents} ALorders={ALorders} ALreservations={ALreservations} cancelorder={cancelorder} changereservation={changereservation} cancelreservation={cancelreservation} updateuser={updateuser} addreview={addreview} logout={logout} />} />
                    <Route path="*" element={
                        <section className="container empty">
                            <h1>{t("app.notfound")}</h1>
                            <Link to="/" className="btn">{t("app.backhome")}</Link>
                        </section>
                    } />
                </Routes>
            </main>

            <Footer />
            <ChatBot />
        </div>
    );
};

export default App;
