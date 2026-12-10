import ALcategories from "../data/categories.json";
import {uselang} from "../js/lang.jsx";


// the menu_items columns. their names are in data/lang/*.json as diet.is_vegan etc.
const ALdiets = ["is_vegetarian","is_vegan","is_gluten_free","is_dairy_free"];


const Filters = ({filters,setfilters,maxprice}) => {
    const {t} = uselang();

    const set = (key,value) => setfilters({...filters,[key]: value});

    const togglediet = (key) => {
        const ALdiet = filters.diets.includes(key) ? filters.diets.filter((d) => d !== key) : [...filters.diets,key];
        set("diets",ALdiet);
    };


    return (
        <div className="filters">
            <input
                type="search"
                className="search"
                placeholder={t("menu.search")}
                value={filters.search}
                onChange={(e) => set("search",e.target.value)}
                aria-label={t("menu.searchlabel")}
            />

            <div className="chips" role="group" aria-label={t("menu.category")}>
                <button className={filters.category === 0 ? "chip active" : "chip"} onClick={() => set("category",0)}>{t("menu.all")}</button>
                {ALcategories.map((c) =>
                    <button key={c.id} className={filters.category === c.id ? "chip active" : "chip"} onClick={() => set("category",c.id)}>{t("cat." + c.id)}</button>
                )}
            </div>

            <div className="filterrow">
                <div className="diets">
                    {ALdiets.map((key) =>
                        <label key={key} className="check">
                            <input type="checkbox" checked={filters.diets.includes(key)} onChange={() => togglediet(key)} />
                            {t("diet." + key)}
                        </label>
                    )}
                </div>

                <label className="pricefilter">
                    {t("menu.maxprice")} <strong>${filters.maxprice}</strong>
                    <input type="range" min="3" max={Math.ceil(maxprice)} step="1" value={filters.maxprice} onChange={(e) => set("maxprice",Number(e.target.value))} />
                </label>

                <label className="sortby">
                    {t("menu.sort")}
                    <select value={filters.sort} onChange={(e) => set("sort",e.target.value)}>
                        <option value="popular">{t("menu.sortpopular")}</option>
                        <option value="low">{t("menu.sortlow")}</option>
                        <option value="high">{t("menu.sorthigh")}</option>
                        <option value="name">{t("menu.sortname")}</option>
                    </select>
                </label>
            </div>
        </div>
    );
};

export default Filters;
