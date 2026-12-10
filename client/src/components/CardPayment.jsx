import {useState} from "react";
import {uselang} from "../js/lang.jsx";


// card types and the regex pattern each card number must match (digits only, no spaces)
// Visa: starts with 4, 13 or 16 digits. Mastercard: 51-55 or 2221-2720, 16 digits. Amex: 34 or 37, 15 digits
const ALcards = [
    ["Visa",/^4\d{12}(\d{3})?$/],
    ["Mastercard",/^(5[1-5]\d{14}|2(22[1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720)\d{12})$/],
    ["Amex",/^3[47]\d{13}$/]
];

const NAME = /^[\p{L}\p{M}\u200c '.-]{2,}$/u; // letters in any language (Persian half-space too), spaces, ' . -
const EXPIRY = /^(0[1-9]|1[0-2])\/(\d{2})$/; // MM/YY, month 01-12
const CVV3 = /^\d{3}$/;
const CVV4 = /^\d{4}$/; // Amex has 4 digits


// which card the number belongs to, or null
const cardtype = (digits) => (ALcards.find(([,pattern]) => pattern.test(digits)) || [null])[0];

// Luhn check: the last digit of every real card number is a check digit,
// so a typo in one digit makes the number fail
const luhn = (digits) => {
    let sum = 0;
    [...digits].reverse().forEach((d,i) => {
        let n = Number(d);
        if (i % 2 === 1) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
        sum += n;
    });
    return sum % 10 === 0;
};

// the card is still valid until the end of its expiry month
const expired = (mm,yy) => new Date(2000 + Number(yy),Number(mm),1) <= new Date();


// "4242424242424242" -> "4242 4242 4242 4242" while typing
const groupdigits = (value) => value.replace(/\D/g,"").slice(0,19).replace(/(\d{4})(?=\d)/g,"$1 ");

// "1228" -> "12/28" while typing
const slashexpiry = (value) => {
    const digits = value.replace(/\D/g,"").slice(0,4);
    return digits.length > 2 ? digits.slice(0,2) + "/" + digits.slice(2) : digits;
};


// the online payment screen (simulated: no card is charged, and the card details never leave the browser)
// autoComplete is "off" so the browser doesn't treat it as a real card form and show its warnings
const CardPayment = ({total,pay,close}) => {
    const {t} = uselang();
    const [form,setform] = useState({card_name: "",card_number: "",expiry: "",cvv: ""});
    const [errors,seterrors] = useState({});
    const [paying,setpaying] = useState(false);

    const digits = form.card_number.replace(/\s/g,"");
    const brand = cardtype(digits);


    const submit = async (e) => {
        e.preventDefault();

        const ALerrors = {};
        if (!NAME.test(form.card_name.trim())) ALerrors.card_name = t("card.err.name");
        if (!brand || !luhn(digits)) ALerrors.card_number = t("card.err.number");
        const match = form.expiry.match(EXPIRY);
        if (!match) ALerrors.expiry = t("card.err.expiry");
        else if (expired(match[1],match[2])) ALerrors.expiry = t("card.err.expired");
        if (!(brand === "Amex" ? CVV4 : CVV3).test(form.cvv)) ALerrors.cvv = t(brand === "Amex" ? "card.err.cvv4" : "card.err.cvv");

        seterrors(ALerrors);
        if (Object.keys(ALerrors).length) return;

        // pretend the bank takes a moment, then place the order.
        // only the card type and last 4 digits are saved, never the full number or CVV
        setpaying(true);
        await new Promise((r) => setTimeout(r,1200));
        try {
            await pay("Paid online · " + brand + " •••• " + digits.slice(-4));
        } catch (err) {
            seterrors({card_number: err.message});
            setpaying(false);
        }
    };


    return (
        <div className="overlay" onClick={paying ? undefined : close}>
            <form className="card paymodal" onSubmit={submit} onClick={(e) => e.stopPropagation()} noValidate>
                <span className="eyebrow">{t("card.eyebrow")}</span>
                <h2>{t("card.title",{total})}</h2>
                <p className="muted small">{t("card.simulated")}</p>

                <label className="field">{t("card.name")}
                    <input value={form.card_name} onChange={(e) => setform({...form,card_name: e.target.value})} autoComplete="off" autoFocus />
                    {errors.card_name && <span className="error">{errors.card_name}</span>}
                </label>

                <label className="field">{t("card.number")}
                    <div className="cardnumber">
                        <input value={form.card_number} onChange={(e) => setform({...form,card_number: groupdigits(e.target.value)})}
                            inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" dir="ltr" />
                        {brand && <span className="cardbrand">{brand}</span>}
                    </div>
                    {errors.card_number && <span className="error">{errors.card_number}</span>}
                </label>

                <div className="formgrid">
                    <label className="field">{t("card.expiry")}
                        <input value={form.expiry} onChange={(e) => setform({...form,expiry: slashexpiry(e.target.value)})}
                            inputMode="numeric" autoComplete="off" placeholder="MM/YY" dir="ltr" />
                        {errors.expiry && <span className="error">{errors.expiry}</span>}
                    </label>
                    <label className="field">{t("card.cvv")}
                        <input value={form.cvv} onChange={(e) => setform({...form,cvv: e.target.value.replace(/\D/g,"").slice(0,4)})}
                            inputMode="numeric" autoComplete="off" placeholder={brand === "Amex" ? "1234" : "123"} dir="ltr" />
                        {errors.cvv && <span className="error">{errors.cvv}</span>}
                    </label>
                </div>

                <p className="demo">{t("card.test")} <strong dir="ltr">4242 4242 4242 4242</strong></p>

                <div className="buttons">
                    <button className="btn" disabled={paying}>{paying ? t("card.paying") : t("card.pay",{total})}</button>
                    <button type="button" className="btn outline" onClick={close} disabled={paying}>{t("common.cancel")}</button>
                </div>
            </form>
        </div>
    );
};

export default CardPayment;
