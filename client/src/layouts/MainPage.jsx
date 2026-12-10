import {Link} from "react-router-dom";
import CoffeeCup from "../components/CoffeeCup.jsx";
import MenuCard from "../components/MenuCard.jsx";
import FoodIcon from "../components/FoodIcon.jsx";
import ALcategories from "../data/categories.json";
import cafe from "../data/cafe.json";
import {money,prettytime} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";
import "../styles/mainpage.css";


const MainPage = ({ALmenu,addtocart}) => {
    const {t} = uselang();
    const special = ALmenu.find((m) => m.is_special);
    const ALpopular = [...ALmenu].filter((m) => !m.is_special).sort((a,b) => b.popularity - a.popularity).slice(0,4);

    const day = new Date().toLocaleDateString("en-US",{weekday: "long"});
    const todayhours = cafe.hours.find((h) => h.day === day);


    return (
        <>
            <section className="hero">
                <div className="container herogrid">
                    <div className="herotext">
                        <span className="eyebrow">{t("home.opentoday",{hours: prettytime(todayhours.open) + " – " + prettytime(todayhours.close)})}</span>
                        <h1>{t("home.h1a")}<br />{t("home.h1b")}<em>{t("home.h1c")}</em>{t("home.h1d")}</h1>
                        <p>{t("cafe.tagline")} {t("home.intro")}</p>
                        <div className="buttons">
                            <Link to="/menu" className="btn">{t("common.ordernow")}</Link>
                            <Link to="/reservation" className="btn outline">{t("common.booktable")}</Link>
                        </div>
                    </div>

                    <div className="heroanim">
                        <CoffeeCup />
                    </div>
                </div>
            </section>

            {special &&
                <section className="container special">
                    <FoodIcon categoryid={special.category_id} size={96} />
                    <div className="specialtext">
                        <span className="eyebrow">{t("common.special")}</span>
                        <h2>{special.name}</h2>
                        <p className="muted">{special.description}</p>
                    </div>
                    <div className="specialbuy">
                        <span className="bigprice">{money(special.price)}</span>
                        <button className="btn" onClick={() => addtocart(special)}>{t("common.addtocart")}</button>
                    </div>
                </section>
            }

            <section className="container section">
                <div className="sectionhead">
                    <div>
                        <span className="eyebrow">{t("home.favorites")}</span>
                        <h2>{t("home.popular")}</h2>
                    </div>
                    <Link to="/menu" className="linkbtn">{t("home.seemenu")}</Link>
                </div>
                <div className="menugrid">
                    {ALpopular.map((item) => <MenuCard key={item.id} item={item} addtocart={addtocart} />)}
                </div>
            </section>

            <section className="container section">
                <div className="sectionhead">
                    <div>
                        <span className="eyebrow">{t("home.ourmenu")}</span>
                        <h2>{t("home.everyhour")}</h2>
                    </div>
                </div>
                <div className="categorygrid">
                    {ALcategories.map((c) =>
                        <Link key={c.id} to={"/menu?category=" + c.id} className="categorycard">
                            <FoodIcon categoryid={c.id} size={64} />
                            <h3>{t("cat." + c.id)}</h3>
                            <span className="muted">{t("home.items",{count: ALmenu.filter((m) => m.category_id === c.id).length})}</span>
                        </Link>
                    )}
                </div>
            </section>

            <section className="container section split">
                <div className="splitcard dark">
                    <span className="eyebrow">{t("home.celebrate")}</span>
                    <h2>{t("home.eventsh2")}</h2>
                    <p>{t("home.eventsp")}</p>
                    <Link to="/events" className="btn light">{t("common.planevent")}</Link>
                </div>
                <div className="splitcard">
                    <span className="eyebrow">{t("footer.visit")}</span>
                    <h2>{cafe.address}</h2>
                    <ul className="hourslist">
                        {cafe.hours.map((h) =>
                            <li key={h.day} className={h.day === day ? "today" : ""}>
                                <span>{t("day." + h.day)}</span>
                                <span>{prettytime(h.open)} – {prettytime(h.close)}</span>
                            </li>
                        )}
                    </ul>
                </div>
            </section>
        </>
    );
};

export default MainPage;
