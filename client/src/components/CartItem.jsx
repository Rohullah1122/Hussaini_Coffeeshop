import FoodIcon from "./FoodIcon.jsx";
import {money} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";


const CartItem = ({item,changeqty,removefromcart}) => {
    const {t} = uselang();

    return (
        <div className="cartitem">
            <FoodIcon categoryid={item.category_id} size={44} />

            <div className="cartiteminfo">
                <h3>{item.name}</h3>
                <span className="muted">{t("cart.each",{price: money(item.price)})}</span>
            </div>

            <div className="qty">
                <button onClick={() => changeqty(item.id,item.quantity - 1)} aria-label={t("cart.less",{name: item.name})}>−</button>
                <span aria-live="polite">{item.quantity}</span>
                <button onClick={() => changeqty(item.id,item.quantity + 1)} aria-label={t("cart.more",{name: item.name})}>+</button>
            </div>

            <strong className="linetotal">{money(item.price * item.quantity)}</strong>

            <button className="linkbtn danger" onClick={() => removefromcart(item.id)}>{t("cart.remove")}</button>
        </div>
    );
};

export default CartItem;
