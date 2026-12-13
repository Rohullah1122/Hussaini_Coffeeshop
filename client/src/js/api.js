// Server address 
const URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// the login token is kept in the browser so the user stays logged in after a refresh
const TOKENKEY = "hussainis_token";

//read the save tokken from localstorage
export const gettoken = () => localStorage.getItem(TOKENKEY);
//save the token in localstorage or remove it if null
export const settoken = (token) => token ? localStorage.setItem(TOKENKEY,token) : localStorage.removeItem(TOKENKEY);


// sends a request and returns the JSON. if the server says no, it throws the server's message
export const api = async (path,method = "GET",body) => {
    //header is extra information we send with request
    const headers = {"Content-Type": "application/json"};
    //get tokken
    const token = gettoken();
    //if user login we add one more header to the request with the tokken so server can know who is logged in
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
