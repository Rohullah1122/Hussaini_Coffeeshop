import {useEffect,useRef,useState} from "react";
import {api} from "../js/api.js";
import "../styles/chatbot.css";


// the questions and answers are in the chatbot_answers table. the server picks the answer
// and fills it in from the database (today's special, diet options, your last order)
const ChatBot = () => {
    const [open,setopen] = useState(false);
    const [text,settext] = useState("");
    const [typing,settyping] = useState(false);
    const [ALquick,setALquick] = useState([]);
    const [ALmessages,setALmessages] = useState([
        {from: "bot",text: "Hi! I'm the Hussaini's coffee assistant ☕ Ask me anything about our menu."}
    ]);

    const bottom = useRef(null);


    // the quick question buttons come from the database too
    useEffect(() => {
        api("/chat/questions").then(setALquick).catch(() => {});
    },[]);

    useEffect(() => {
        bottom.current?.scrollIntoView({behavior: "smooth"});
    },[ALmessages,typing,open]);


    const ask = async (question) => {
        if (!question.trim()) return;

        setALmessages((ALold) => [...ALold,{from: "me",text: question}]);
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
                <section className="chatwindow" aria-label="Coffee assistant">
                    <header className="chathead">
                        <div>
                            <strong>Coffee assistant</strong>
                            <span>Usually replies instantly</span>
                        </div>
                        <button onClick={() => setopen(false)} aria-label="Close chat">✕</button>
                    </header>

                    <div className="chatbody">
                        {ALmessages.map((m,i) =>
                            <p key={i} className={m.from === "me" ? "bubble me" : "bubble bot"}>{m.text}</p>
                        )}
                        {typing && <p className="bubble bot typing"><span /><span /><span /></p>}
                        <div ref={bottom} />
                    </div>

                    <div className="quick">
                        {ALquick.map((q) => <button key={q} onClick={() => ask(q)}>{q}</button>)}
                    </div>

                    <form className="chatform" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
                        <input value={text} onChange={(e) => settext(e.target.value)} placeholder="Ask about our menu..." aria-label="Your question" />
                        <button className="btn small">Send</button>
                    </form>
                </section>
            }

            <button className="chatbubble" onClick={() => setopen(!open)} aria-label={open ? "Close coffee assistant" : "Open coffee assistant"}>
                {open ? "✕" : "☕"}
            </button>
        </div>
    );
};

export default ChatBot;
