import { useState, useEffect } from "react";
import { api } from "./api";

export function useResource(path) {
  const [state, setState] = useState({});
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!path) return;
    let current = true;
    api(path, { auth: true })
      .then((data) => {
        if (current) setState({ path, data });
      })
      .catch((e) => {
        if (current) setState({ path, error: e.message });
      });
    return () => {
      current = false;
    };
  }, [path, version]);
  return { ...(state.path === path ? state : {}), reload: () => setVersion((n) => n + 1) };
}
