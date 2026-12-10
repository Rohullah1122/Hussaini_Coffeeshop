import {Link} from "react-router-dom";
import cafe from "../data/cafe.json";
import {prettytime} from "../js/helpers.js";
import {uselang} from "../js/lang.jsx";


const Footer = () => {
    const {t} = uselang();
    const weekday = cafe.hours[0];
    const saturday = cafe.hours[5];
    const sunday = cafe.hours[6];


    return (
        <footer className="footer">
            <div className="container footergrid">
                <div>
                    <h3>Hussaini's Coffee Shop</h3>
                    <p>{t("cafe.tagline")}</p>
                </div>

                <div>
                    <h4>{t("footer.visit")}</h4>
                    <p>{cafe.address}</p>
                    <p>{cafe.phone}</p>
                    <p>{cafe.email}</p>
                </div>

                <div>
                    <h4>{t("footer.hours")}</h4>
                    <p>{t("footer.monfri")} {prettytime(weekday.open)} – {prettytime(weekday.close)}</p>
                    <p>{t("footer.sat")} {prettytime(saturday.open)} – {prettytime(saturday.close)}</p>
                    <p>{t("footer.sun")} {prettytime(sunday.open)} – {prettytime(sunday.close)}</p>
                </div>

                <div>
                    <h4>{t("footer.explore")}</h4>
                    <Link to="/menu">{t("nav.menu")}</Link>
                    <Link to="/reservation">{t("common.booktable")}</Link>
                    <Link to="/events">{t("nav.events")}</Link>
                    <Link to="/account">{t("footer.account")}</Link>
                </div>
            </div>
            <p className="copyright">© {new Date().getFullYear()} Hussaini's Coffee Shop · {t("footer.system")}</p>
        </footer>
    );
};

export default Footer;
