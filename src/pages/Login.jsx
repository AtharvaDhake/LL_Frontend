import { Link, Navigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { signIn } from "../redux/slice/authSlice";
import { Art } from "../components/UI";

export default function Login({ register = false }) {
  const location = useLocation();
  const dispatch = useDispatch();
  const { user, expired } = useSelector((s) => s.auth);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const from = location.state?.from || "/profile";
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const warning = await dispatch(
        signIn(register ? "register" : "login", Object.fromEntries(new FormData(e.currentTarget))),
      );
      if (warning) window.alert(warning);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  if (user) return <Navigate to={from} replace />;
  return (
    <div className="auth-page block-space">
      <form className="surface form" onSubmit={submit}>
        <Art n={1} />
        <h1>{register ? "Create an account" : "Welcome back"}</h1>
        {expired && <p role="status">Your session ended. Please sign in again.</p>}
        {register && (
          <label>
            Name
            <input required autoComplete="name" name="name" />
          </label>
        )}
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            type={show ? "text" : "password"}
            name="password"
            minLength={register ? 8 : 1}
            placeholder={register ? "At least 8 characters" : ""}
            required
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={show} onChange={() => setShow(!show)} />
          Show password
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
        </button>
        <p>
          {register ? "Already registered? " : "New here? "}
          <Link state={{ from }} className="text-link" to={register ? "/login" : "/register"}>
            {register ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </form>
    </div>
  );
}
