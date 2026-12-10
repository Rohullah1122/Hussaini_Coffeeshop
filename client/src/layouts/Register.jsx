import {useState} from "react";
import {Link,Navigate,useNavigate} from "react-router-dom";
import {uselang} from "../js/lang.jsx";
import "../styles/account.css";


const Register = ({user,register}) => {
    const navigate = useNavigate();
    const {t} = uselang();

    const [form,setform] = useState({full_name: "",email: "",phone: "",password: "",again: ""});
    const [errors,seterrors] = useState({});


    if (user) return <Navigate to="/account" replace />;


    const set = (key) => (e) => setform({...form,[key]: e.target.value});


    const submit = async (e) => {
        e.preventDefault();

        const ALerrors = {};
        if (form.full_name.trim().length < 2) ALerrors.full_name = t("err.name");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) ALerrors.email = t("err.email");
        if (form.phone && !/^[0-9()+\-\s]{10,}$/.test(form.phone.trim())) ALerrors.phone = t("err.phone");
        if (form.password.length < 6) ALerrors.password = t("reg.err.password");
        if (form.password !== form.again) ALerrors.again = t("reg.err.again");

        seterrors(ALerrors);
        if (Object.keys(ALerrors).length) return;

        const problem = await register({full_name: form.full_name.trim(),email: form.email,phone: form.phone.trim(),password: form.password});
        if (problem) return seterrors({email: problem});

        navigate("/account");
    };


    return (
        <section className="container section authpage">
            <form className="card authcard" onSubmit={submit} noValidate>
                <span className="eyebrow">{t("reg.join")}</span>
                <h1>{t("reg.title")}</h1>
                <p className="muted small">{t("reg.intro")}</p>

                <label className="field">{t("reg.fullname")}
                    <input value={form.full_name} onChange={set("full_name")} autoComplete="name" />
                    {errors.full_name && <span className="error">{errors.full_name}</span>}
                </label>
                <label className="field">{t("form.email")}
                    <input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
                    {errors.email && <span className="error">{errors.email}</span>}
                </label>
                <label className="field">{t("reg.phone")}
                    <input value={form.phone} onChange={set("phone")} autoComplete="tel" />
                    {errors.phone && <span className="error">{errors.phone}</span>}
                </label>
                <label className="field">{t("login.password")}
                    <input type="password" value={form.password} onChange={set("password")} autoComplete="new-password" />
                    {errors.password && <span className="error">{errors.password}</span>}
                </label>
                <label className="field">{t("reg.again")}
                    <input type="password" value={form.again} onChange={set("again")} autoComplete="new-password" />
                    {errors.again && <span className="error">{errors.again}</span>}
                </label>

                <button className="btn full">{t("reg.button")}</button>
                <p className="muted small">{t("reg.have")} <Link to="/login">{t("nav.login")}</Link></p>
            </form>
        </section>
    );
};

export default Register;
