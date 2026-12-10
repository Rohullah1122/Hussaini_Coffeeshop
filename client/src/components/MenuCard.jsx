import {useState} from "react";
import FoodIcon from "./FoodIcon.jsx";
import {money} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";
import "../styles/menu.css";


const MenuCard = ({item,addtocart,incart = 0}) => {
    const [added,setadded] = useState(false);
    const [showing,setshowing] = useState(false);
    const {t} = uselang();


    const add = () => {
        addtocart(item);
        setadded(true);
        setTimeout(() => setadded(false),1200);
    };


    const ALtags = [
        item.is_vegan && t("diet.is_vegan"),
        item.is_vegetarian && !item.is_vegan && t("diet.is_vegetarian"),
        item.is_gluten_free && t("diet.is_gluten_free"),
        item.is_dairy_free && t("diet.is_dairy_free")
    ].filter(Boolean);


    return (
        <article className={item.is_available ? "menucard" : "menucard soldout"}>
            <div className="menucardtop">
                <FoodIcon categoryid={item.category_id} />
                {item.is_special && <span className="ribbon">{t("common.special")}</span>}
                {!item.is_available && <span className="ribbon grey">{t("menu.soldout")}</span>}
            </div>

            <div className="menucardbody">
                <div className="menucardtitle">
                    <h3>{item.name}</h3>
                    <span className="price">{money(item.price)}</span>
                </div>
                <p className="muted">{item.description}</p>

                {ALtags.length > 0 &&
                    <div className="tags">
                        {ALtags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
                    </div>
                }

                <button className="linkbtn" onClick={() => setshowing(!showing)} aria-expanded={showing}>
                    {showing ? t("menu.hideingredients") : t("menu.ingredients")}
                </button>
                {showing && <p className="ingredients">{item.ingredients.join(", ")}</p>}

                <button className={added ? "btn full added" : "btn full"} onClick={add} disabled={!item.is_available}>
                    {!item.is_available ? t("menu.soldout") : added ? t("menu.added") : incart > 0 ? t("menu.addanother",{count: incart}) : t("common.addtocart")}
                </button>
            </div>
        </article>
    );
};

export default MenuCard;
