// Talks to the Express server (Assignment 2). Every page gets its data through this file.
const URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// the admin login token is kept in the browser (its own key, so it doesn't mix with a customer login)
const TOKENKEY = "hussainis_admintoken";

export const gettoken = () => localStorage.getItem(TOKENKEY);
export const settoken = (token) => token ? localStorage.setItem(TOKENKEY,token) : localStorage.removeItem(TOKENKEY);


// sends a request and returns the JSON. if the server says no, it throws the server's message
export const api = async (path,method = "GET",body) => {
    const headers = {"Content-Type": "application/json"};
    const token = gettoken();
    if (token) headers.Authorization = "Bearer " + token;

    let res;
    try {
        res = await fetch(URL + path,{method,headers,body: body ? JSON.stringify(body) : undefined});
    } catch {
        throw new Error("Can't reach the server. Is it running on port 5000?");
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    return data;
};
