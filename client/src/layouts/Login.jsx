import {useState} from "react";
import {Link,Navigate,useNavigate} from "react-router-dom";
import {uselang} from "../js/lang.jsx";
import "../styles/account.css";


const Login = ({user,login}) => {
    const navigate = useNavigate();
    const {t} = uselang();

    const [email,setemail] = useState("");
    const [password,setpassword] = useState("");
    const [error,seterror] = useState("");


    if (user) return <Navigate to="/account" replace />;


    const submit = async (e) => {
        e.preventDefault();

        if (!email.trim() || !password) return seterror(t("login.err"));

        const problem = await login(email,password);
        if (problem) return seterror(problem);

        navigate("/account");
    };


    return (
        <section className="container section authpage">
            <form className="card authcard" onSubmit={submit} noValidate>
                <span className="eyebrow">{t("login.welcome")}</span>
                <h1>{t("nav.login")}</h1>

                <label className="field">{t("form.email")}
                    <input type="email" value={email} onChange={(e) => setemail(e.target.value)} autoComplete="username" />
                </label>
                <label className="field">{t("login.password")}
                    <input type="password" value={password} onChange={(e) => setpassword(e.target.value)} autoComplete="current-password" />
                </label>

                {error && <p className="error">{error}</p>}
                <button className="btn full">{t("nav.login")}</button>

                <p className="muted small">{t("login.new")} <Link to="/register">{t("reg.title")}</Link></p>
                <p className="demo">{t("login.demo")} <strong>demo@hussainis.com</strong> / <strong>demo123</strong></p>
            </form>
        </section>
    );
};

export default Login;
