import {useState} from "react";
import {Link,useNavigate} from "react-router-dom";
import CartItem from "../components/CartItem.jsx";
import CardPayment from "../components/CardPayment.jsx";
import cafe from "../data/cafe.json";
import {money} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";
import "../styles/cart.css";


const Cart = ({ALcart,user,changeqty,removefromcart,placeorder}) => {
    const navigate = useNavigate();
    const {t} = uselang();

    const [form,setform] = useState({
        customer_name: user ? user.full_name : "",
        phone: user ? user.phone || "" : "",
        order_type: "pickup",
        address: "",
        payment: "Pay at pickup",
        notes: ""
    });
    const [errors,seterrors] = useState({});
    const [sending,setsending] = useState(false);
    const [carding,setcarding] = useState(false); // the card payment screen is open


    const subtotal = ALcart.reduce((sum,c) => sum + c.price * c.quantity,0);
    const tax = subtotal * cafe.tax_rate;
    const delivery = form.order_type === "delivery" ? cafe.delivery_fee : 0;
    const total = subtotal + tax + delivery;


    const set = (key) => (e) => setform({...form,[key]: e.target.value});


    const checkout = async (e) => {
        e.preventDefault();

        const ALerrors = {};
        if (form.customer_name.trim().length < 2) ALerrors.customer_name = t("err.name");
        if (!/^[0-9()+\-\s]{10,}$/.test(form.phone.trim())) ALerrors.phone = t("err.phone");
        if (form.order_type === "delivery" && form.address.trim().length < 6) ALerrors.address = t("cart.err.address");

        seterrors(ALerrors);
        if (Object.keys(ALerrors).length) return;

        // paying online: open the card screen first, it places the order after the card is checked
        if (form.payment === "Pay online (simulated)") return setcarding(true);

        try {
            await send(form.payment);
        } catch (err) {
            seterrors({server: err.message});
        }
    };


    // places the order. the server checks the items and works out the real total
    const send = async (payment) => {
        setsending(true);
        try {
            const id = await placeorder({
                customer_name: form.customer_name.trim(),
                phone: form.phone.trim(),
                order_type: form.order_type,
                address: form.order_type === "delivery" ? form.address.trim() : null,
                payment,
                notes: form.notes.trim()
            });
            navigate("/order/" + id);
        } catch (err) {
            setsending(false);
            throw err;
        }
    };


    if (!ALcart.length) {
        return (
            <section className="container section empty">
                <h1>{t("cart.empty")}</h1>
                <p className="muted">{t("cart.emptyp")}</p>
                <Link to="/menu" className="btn">{t("cart.browse")}</Link>
            </section>
        );
    }


    return (
        <section className="container section">
            <div className="pagehead">
                <span className="eyebrow">{t("cart.checkout")}</span>
                <h1>{t("cart.title")}</h1>
            </div>

            <div className="cartgrid">
                <div className="card">
                    {ALcart.map((item) =>
                        <CartItem key={item.id} item={item} changeqty={changeqty} removefromcart={removefromcart} />
                    )}
                    <Link to="/menu" className="linkbtn">{t("cart.addmore")}</Link>
                </div>

                <form className="card checkout" onSubmit={checkout} noValidate>
                    <h2>{t("cart.how")}</h2>
                    <div className="toggle">
                        {["pickup","delivery"].map((type) =>
                            <label key={type} className={form.order_type === type ? "active" : ""}>
                                <input type="radio" name="order_type" value={type} checked={form.order_type === type}
                                    onChange={(e) => setform({...form,order_type: e.target.value,payment: e.target.value === "pickup" ? "Pay at pickup" : "Pay online (simulated)"})} />
                                {t("cart." + type)}
                            </label>
                        )}
                    </div>

                    <label className="field">{t("form.name")}
                        <input value={form.customer_name} onChange={set("customer_name")} autoComplete="name" />
                        {errors.customer_name && <span className="error">{errors.customer_name}</span>}
                    </label>

                    <label className="field">{t("form.phone")}
                        <input value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="403-555-0100" />
                        {errors.phone && <span className="error">{errors.phone}</span>}
                    </label>

                    {form.order_type === "delivery" &&
                        <label className="field">{t("cart.address")}
                            <input value={form.address} onChange={set("address")} autoComplete="street-address" />
                            {errors.address && <span className="error">{errors.address}</span>}
                        </label>
                    }

                    <label className="field">{t("cart.payment")}
                        <select value={form.payment} onChange={set("payment")}>
                            {/* the value saved in the database stays in English, only the label is translated */}
                            {form.order_type === "pickup" && <option value="Pay at pickup">{t("pay.Pay at pickup")}</option>}
                            <option value="Pay online (simulated)">{t("pay.Pay online (simulated)")}</option>
                        </select>
                    </label>

                    <label className="field">{t("form.notes")}
                        <textarea rows="2" value={form.notes} onChange={set("notes")} placeholder={t("cart.notesph")} />
                    </label>

                    <div className="totals">
                        <p><span>{t("cart.subtotal")}</span><span>{money(subtotal)}</span></p>
                        <p><span>{t("cart.gst5")}</span><span>{money(tax)}</span></p>
                        {form.order_type === "delivery" && <p><span>{t("cart.deliveryfee")}</span><span>{money(delivery)}</span></p>}
                        <p className="grand"><span>{t("cart.total")}</span><span>{money(total)}</span></p>
                    </div>

                    {errors.server && <p className="error">{errors.server}</p>}
                    <button className="btn full" disabled={sending}>{sending ? t("cart.placing") : t("cart.place",{total: money(total)})}</button>
                    {!user && <p className="muted small">{t("cart.guest")} <Link to="/login">{t("nav.login")}</Link> {t("cart.guest2")}</p>}
                </form>
            </div>

            {/* outside the checkout form, because a form can't be inside another form */}
            {carding && <CardPayment total={money(total)} pay={send} close={() => setcarding(false)} />}
        </section>
    );
};

export default Cart;
