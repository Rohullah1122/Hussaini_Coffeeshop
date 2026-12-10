import {useEffect,useRef,useState} from "react";
import {api} from "../js/api.js";
import {uselang} from "../js/lang.jsx";
import "../styles/chatbot.css";


// the questions and answers are in the chatbot_answers table. the server picks the answer
// and fills it in from the database (today's special, diet options, your last order)
const ChatBot = () => {
    const {t} = uselang();
    const [open,setopen] = useState(false);
    const [text,settext] = useState("");
    const [typing,settyping] = useState(false);
    const [ALquick,setALquick] = useState([]);
    const [ALmessages,setALmessages] = useState([]);

    const bottom = useRef(null);


    // the quick question buttons come from the database too
    useEffect(() => {
        api("/chat/questions").then(setALquick).catch(() => {});
    },[]);

    useEffect(() => {
        bottom.current?.scrollIntoView({behavior: "smooth"});
    },[ALmessages,typing,open]);


    // shown = the text in the chat bubble (it can be translated), question = what is sent to the server
    const ask = async (question,shown = question) => {
        if (!question.trim()) return;

        setALmessages((ALold) => [...ALold,{from: "me",text: shown}]);
        settext("");
        settyping(true);

        // the login token goes with it, so the server knows whose last order to look up
        let reply;
        try {
            reply = (await api("/chat","POST",{message: question})).reply;
        } catch (err) {
            reply = err.message;
        }

        setALmessages((ALold) => [...ALold,{from: "bot",text: reply}]);
        settyping(false);
    };


    return (
        <div className="chatbot">
            {open &&
                <section className="chatwindow" aria-label={t("chat.title")}>
                    <header className="chathead">
                        <div>
                            <strong>{t("chat.title")}</strong>
                            <span>{t("chat.sub")}</span>
                        </div>
                        <button onClick={() => setopen(false)} aria-label={t("chat.close")}>✕</button>
                    </header>

                    <div className="chatbody">
                        {/* the greeting changes with the language */}
                        <p className="bubble bot">{t("chat.hello")}</p>
                        {ALmessages.map((m,i) =>
                            <p key={i} className={m.from === "me" ? "bubble me" : "bubble bot"}>{m.text}</p>
                        )}
                        {typing && <p className="bubble bot typing"><span /><span /><span /></p>}
                        <div ref={bottom} />
                    </div>

                    <div className="quick">
                        {/* the button shows the question in your language, but sends the English one the database knows */}
                        {ALquick.map((q) => <button key={q} onClick={() => ask(q,t("chatq." + q,{},q))}>{t("chatq." + q,{},q)}</button>)}
                    </div>

                    <form className="chatform" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
                        <input value={text} onChange={(e) => settext(e.target.value)} placeholder={t("chat.placeholder")} aria-label={t("chat.question")} />
                        <button className="btn small">{t("chat.send")}</button>
                    </form>
                </section>
            }

            <button className="chatbubble" onClick={() => setopen(!open)} aria-label={open ? t("chat.closebot") : t("chat.openbot")}>
                {open ? "✕" : "☕"}
            </button>
        </div>
    );
};

export default ChatBot;
