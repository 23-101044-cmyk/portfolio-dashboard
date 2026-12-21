import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import "./Modal.css";

const ConfirmContext = createContext(async () => false);

// "are you sure?" box, used before anything gets deleted. const ok = await confirm({...})
export function ConfirmProvider({ children }) {
  const [ask, setAsk] = useState(null);
  const btnRef = useRef(null);

  const confirm = useCallback((opts) => new Promise((resolve) => setAsk({ ...opts, resolve })), []);
  const close = (answer) => { ask.resolve(answer); setAsk(null); };

  useEffect(() => {
    if (!ask) return;
    btnRef.current && btnRef.current.focus();
    const key = (e) => { if (e.key === "Escape") close(false); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {ask && (
        <div className="modalbg" onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
          <div className="modal small" role="alertdialog" aria-modal="true" aria-labelledby="confirmtitle">
            <span className="label modaltag">{ask.tag || "Delete"}</span>
            <h2 id="confirmtitle" className="modaltitle">{ask.title || "Are you sure?"}</h2>
            {ask.text && <p className="modaltext">{ask.text}</p>}
            <div className="modalbtns">
              <button type="button" className="btn ghost" onClick={() => close(false)}>Cancel</button>
              <button type="button" className={"btn " + (ask.danger === false ? "" : "danger")} ref={btnRef} onClick={() => close(true)}>{ask.yes || "Delete"}</button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}
