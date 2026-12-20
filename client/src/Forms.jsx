import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useSite } from "./state";
import { api } from "./utils/api";
export function Modal({ children, close }) {
  const ref = useRef();
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      node.close();
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialogtitle"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-body">
        <button
          type="button"
          className="close"
          aria-label="Close"
          onClick={close}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function useTask() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function run(fn) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return {
    busy,
    run,
    error: error ? (
      <p className="error" role="alert">
        {error}
      </p>
    ) : null,
  };
}
export function Auth() {
  const { finishLogin, status } = useSite(),
    [creating, set] = useState(false),
    task = useTask();
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    task.run(async () =>
      finishLogin(
        await api("user/" + (creating ? "register" : "login"), "POST", data),
      ),
    );
  }
  return (
    <form className="stack" onSubmit={submit}>
      <h2 id="dialogtitle">
        {creating ? "Create an account" : "Welcome back"}
      </h2>
      <p>Save homes across devices, list a property and arrange tours.</p>
      <label>
        Username
        <input
          required
          autoComplete="username"
          pattern="[A-Za-z0-9_]{3,24}"
          title="3–24 letters, numbers or underscores"
          name="username"
          placeholder="Your username"
        />
      </label>
      <label>
        Password
        <input
          required
          type="password"
          name="password"
          minLength={10}
          maxLength={128}
          autoComplete={creating ? "new-password" : "current-password"}
          placeholder="At least 10 characters"
        />
      </label>
      {status === "offline" && (
        <p className="error">
          Account service offline. You can try sample tours without signing in.
        </p>
      )}
      {task.error}
      <button disabled={task.busy} className="btn">
        {task.busy ? "Working…" : creating ? "Create account" : "Sign in"}
      </button>
      <button type="button" className="link" onClick={() => set(!creating)}>
        {creating ? "Already registered? Sign in" : "Create a free account"}
      </button>
      {import.meta.env.VITE_ENABLE_AUTH0 === "true" && (
        <button
          type="button"
          className="outline"
          onClick={() =>
            task.run(async () => {
              const { login } = await import("./auth0");
              await login();
            })
          }
        >
          Continue with Auth0
        </button>
      )}
    </form>
  );
}
