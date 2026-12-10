import {Outlet} from "react-router-dom";
import Sidebar from "./Sidebar.jsx";


const Layout = ({admin,logout,refresh,problem,ALorders,ALreservations,ALmessages}) => {
    const pendingorders = ALorders.filter((o) => o.status === "pending").length;
    const pendingbookings = ALreservations.filter((r) => r.status === "pending").length;
    const unreadmessages = ALmessages.filter((m) => !m.is_read).length;


    return (
        <div className="shell">
            <Sidebar admin={admin} logout={logout} refresh={refresh} pendingorders={pendingorders} pendingbookings={pendingbookings} unreadmessages={unreadmessages} />
            <main className="content">
                {/* the server's message when a change didn't work */}
                {problem && <p className="error">{problem}</p>}
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
