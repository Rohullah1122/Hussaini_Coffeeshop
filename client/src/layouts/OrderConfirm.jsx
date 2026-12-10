import {useEffect,useState} from "react";
import {Link,useParams} from "react-router-dom";
import {api} from "../js/api.js";
import {money,STEPS,steplabel} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";
import "../styles/cart.css";


const OrderConfirm = () => {
    const {id} = useParams();
    const [order,setorder] = useState(null);
    const [missing,setmissing] = useState(false);
    const {t} = uselang();


    // load the order, then check again every 10 seconds so the status the admin changes shows up
    useEffect(() => {
        const load = () => api("/orders/" + id).then(setorder).catch(() => setmissing(true));
        load();
        const timer = setInterval(load,10000);
        return () => clearInterval(timer);
    },[id]);


    if (!order && !missing) return <section className="container section empty"><p className="muted">{t("order.loading")}</p></section>;

    if (!order) {
        return (
            <section className="container section empty">
                <h1>{t("order.notfound")}</h1>
                <Link to="/menu" className="btn">{t("order.backmenu")}</Link>
            </section>
        );
    }

    // the admin changes the status, and it shows up here right away
    const status = order.status;
    const current = STEPS.indexOf(status);


    return (
        <section className="container section narrow">
            <div className="card confirm">
                <div className="checkmark" aria-hidden="true">✓</div>
                <span className="eyebrow">{t("order.number",{id: order.id})}</span>
                <h1>{t("order.thanks",{name: order.customer_name.split(" ")[0]})}</h1>
                <p className="muted">
                    {order.order_type === "pickup" ? t("order.pickupmsg") : t("order.deliverymsg",{address: order.address})}
                </p>

                {status === "cancelled" ?
                    <p className="statusline cancelled">{t("order.cancelled")}</p>
                    :
                    <ol className="tracker">
                        {STEPS.map((s,i) =>
                            <li key={s} className={i <= current ? "done" : ""}>
                                <span className="dot" />
                                {t("status." + steplabel(s,order.order_type))}
                            </li>
                        )}
                    </ol>
                }

                <div className="receipt">
                    {order.items.map((i) =>
                        <p key={i.menu_item_id}><span>{i.quantity} × {i.item_name}</span><span>{money(i.unit_price * i.quantity)}</span></p>
                    )}
                    <p><span>{t("cart.gst")}</span><span>{money(order.tax)}</span></p>
                    {order.delivery_fee > 0 && <p><span>{t("cart.deliveryfee")}</span><span>{money(order.delivery_fee)}</span></p>}
                    <p className="grand"><span>{t("cart.total")} · {t("pay." + order.payment,{},order.payment)}</span><span>{money(order.total)}</span></p>
                </div>

                <div className="buttons center">
                    <Link to="/menu" className="btn outline">{t("order.more")}</Link>
                    <Link to="/account" className="btn">{t("order.track")}</Link>
                </div>
            </div>
        </section>
    );
};

export default OrderConfirm;
