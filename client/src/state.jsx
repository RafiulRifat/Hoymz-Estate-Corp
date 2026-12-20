import { createContext, useContext, useEffect, useRef, useState } from "react";
import { api, read, store } from "./utils/api";
import { samples } from "./catalog";
import { useNavigate } from "react-router-dom";
const Context = createContext();
export const useSite = () => useContext(Context);
export function Site({ children }) {
  const [homes, setHomes] = useState(samples),
    [user, setUser] = useState(null),
    [guest, setGuest] = useState(() =>
      read("guest", { saved: [], searches: [] }),
    ),
    [localTours, setLocalTours] = useState(() => read("tours", [])),
    [tours, setTours] = useState([]),
    [owned, setOwned] = useState([]);
  const [status, setStatus] = useState("loading"),
    [message, setMessage] = useState(""),
    [dialog, setDialog] = useState(null),
    [compare, setCompare] = useState(() => read("compare", []));
  const work = useRef(0),
    writes = useRef(false),
    timer = useRef();
  const go = useNavigate();
  function flash(msg) {
    clearTimeout(timer.current);
    setMessage(msg);
    timer.current = setTimeout(() => setMessage(""), 3300);
  }
  async function refresh() {
    const current = ++work.current;
    try {
      const [profile, list] = await Promise.all([
        api("user/me"),
        api("residency/allresd"),
      ]);
      const [visits, own] = profile
        ? await Promise.all([api("tours"), api("residency/mine")])
        : [[], []];
      if (current !== work.current) return;
      setUser(profile);
      setHomes([...list, ...samples]);
      setTours(visits);
      setOwned(own);
      setStatus("ready");
    } catch {
      if (current === work.current) setStatus("offline");
    }
  }
  useEffect(() => {
    if (
      import.meta.env.VITE_ENABLE_AUTH0 === "true" &&
      location.search.includes("state=") &&
      location.search.includes("code=")
    ) {
      import("./auth0")
        .then((m) => m.callback())
        .catch(() => flash("Auth0 could not sign you in."))
        .finally(() => {
          go("/", { replace: true });
          refresh();
        });
    } else refresh();
    return () => clearTimeout(timer.current);
  }, []);
  const personal = user || guest;
  async function toggle(key, value) {
    if (writes.current) return;
    const remove = personal[key].includes(value);
    const updated = {
      ...personal,
      [key]: remove
        ? personal[key].filter((x) => x !== value)
        : [value, ...personal[key]],
    };
    try {
      writes.current = true;
      if (user)
        setUser(
          await api("user/saved", "PUT", {
            saved: updated.saved,
            searches: updated.searches,
          }),
        );
      else {
        store("guest", updated);
        setGuest(updated);
      }
      flash(
        (key === "saved" ? "Home" : "Search") +
          (remove ? " removed" : " saved") +
          (!user ? " on this device." : "."),
      );
    } catch (e) {
      flash(e.message);
    } finally {
      writes.current = false;
    }
  }
  function pick(id) {
    if (compare.length === 3 && !compare.includes(id))
      return flash("Compare up to three homes. Remove one to add another.");
    const ids = compare.includes(id)
      ? compare.filter((x) => x !== id)
      : [...compare, id];
    store("compare", ids);
    setCompare(ids);
  }
  function saveDemo(row) {
    const updated = [row, ...localTours.filter((t) => t.id !== row.id)];
    store("tours", updated);
    setLocalTours(updated);
  }
  async function finishLogin(account) {
    ++work.current;
    setUser(account);
    const dest = dialog?.dest;
    setDialog(null);
    await refresh();
    if (dest) go(dest);
    flash("Signed in as " + account.username);
  }
  async function logout() {
    try {
      await api("user/logout", "POST", {});
      setUser(null);
      setTours([]);
      setOwned([]);
      setHomes(samples);
      go("/");
      await refresh();
      flash("Signed out");
    } catch (e) {
      flash(e.message);
    }
  }
  function members(dest) {
    if (user) go(dest);
    else setDialog({ type: "auth", dest });
  }
  const all = [...homes, ...owned.filter((o) => !o.active)];
  return (
    <Context.Provider
      value={{
        homes,
        all,
        user,
        owned,
        tours,
        localTours,
        saveDemo,
        refresh,
        flash,
        personal,
        toggle,
        pick,
        compare,
        dialog,
        setDialog,
        finishLogin,
        logout,
        members,
        status,
      }}
    >
      {children}
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </Context.Provider>
  );
}
