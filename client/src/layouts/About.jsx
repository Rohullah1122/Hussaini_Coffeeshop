import {Link} from "react-router-dom";
import FoodIcon from "../components/FoodIcon.jsx";
import {uselang} from "../js/lang.jsx";
import "../styles/mainpage.css";


// [text key, icon]. the titles and texts are in data/lang/*.json
const ALvalues = [["about.v1",1],["about.v2",4],["about.v3",2]];


const About = () => {
    const {t} = uselang();

    return (
        <>

        {/* our story section about coffeeshop */}
            <section className="container section narrow">
                <span className="eyebrow">{t("about.eyebrow")}</span>
                <h1>{t("about.title")}</h1>
                <p className="lead">{t("about.lead")}</p>
                <p className="muted">{t("about.p")}</p>
            </section>


{/* drink cards coffee baked every morning */}
            <section className="container section">
                <div className="categorygrid">
                    {ALvalues.map(([key,icon]) =>
                        <div key={key} className="categorycard static">
                            <FoodIcon categoryid={icon} size={64} />
                            <h3>{t(key + "title")}</h3>
                            <p className="muted">{t(key)}</p>
                        </div>
                    )}
                </div>
            </section>

{/* order pick up in ten minutes or book a table */}
            <section className="container section split">
                <div className="splitcard dark">
                    <span className="eyebrow">{t("about.sayhi")}</span>
                    <h2>{t("about.waiting")}</h2>
                    <p>{t("about.bookahead")}</p>
                    <Link to="/reservation" className="btn light">{t("common.booktable")}</Link>
                </div>
                <div className="splitcard">
                    <span className="eyebrow">{t("about.hungry")}</span>
                    <h2>{t("about.pickup10")}</h2>
                    <p className="muted">{t("about.skip")}</p>
                    <Link to="/menu" className="btn">{t("about.seemenu")}</Link>
                </div>
            </section>
        </>
    );
};

export default About;
