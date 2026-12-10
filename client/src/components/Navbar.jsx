import {useState} from "react";
import {Link,NavLink} from "react-router-dom";
import {LANGS,uselang} from "../js/lang.jsx";
import "../styles/navbar.css";


// the second value is the key of the text in data/lang/*.json
const ALlinks = [
    ["/","nav.home"],
    ["/menu","nav.menu"],
    ["/reservation","nav.reservations"],
    ["/events","nav.events"],
    ["/about","nav.about"],
    ["/contact","nav.contact"]
];


const Navbar = ({cartcount,user}) => {
    const [open,setopen] = useState(false);
    const {t,lang,setlang} = uselang();


    return (
        <header className="navbar">
            <div className="navinner">
                <Link to="/" className="logo" onClick={() => setopen(false)}>
                    <span className="logomark">H</span>
                    <span>Hussaini's <em>Coffee</em></span>
                </Link>

                <nav className={open ? "navlinks open" : "navlinks"}>
                    {ALlinks.map(([to,label]) =>
                        <NavLink key={to} to={to} end={to === "/"} onClick={() => setopen(false)}>{t(label)}</NavLink>
                    )}
                </nav>

                <div className="navright">
                    {/* language switch: English, French, Persian */}
                    <div className="langswitch" role="group" aria-label="Language">
                        {LANGS.map(([code,label]) =>
                            <button key={code} className={lang === code ? "active" : ""} onClick={() => setlang(code)} aria-pressed={lang === code}>{label}</button>
                        )}
                    </div>

                    <Link to="/cart" className="carticon" aria-label={t("nav.cartlabel",{count: cartcount})} onClick={() => setopen(false)}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 6h15l-1.5 9h-12z" /><path d="M6 6 5 3H2" /><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
                        </svg>
                        {cartcount > 0 && <span key={cartcount} className="cartbadge">{cartcount}</span>}
                    </Link>

                    <Link to={user ? "/account" : "/login"} className="btn small" onClick={() => setopen(false)}>
                        {user ? user.full_name.split(" ")[0] : t("nav.login")}
                    </Link>

                    <button className="menutoggle" onClick={() => setopen(!open)} aria-label={open ? t("nav.closemenu") : t("nav.openmenu")} aria-expanded={open}>
                        <span /><span /><span />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
