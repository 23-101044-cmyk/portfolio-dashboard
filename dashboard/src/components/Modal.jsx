import { useEffect } from "react";
import "./Modal.css";

// side panel for the add / edit forms
function Modal({ title, tag, onClose, children, wide, busy }) {
  useEffect(() => {
    const key = (e) => { if (e.key === "Escape" && !busy) onClose(); };
    window.addEventListener("keydown", key);
    document.body.classList.add("modalopen");
    return () => { window.removeEventListener("keydown", key); document.body.classList.remove("modalopen"); };
  }, [onClose, busy]);

  return (
    <div className="modalbg drawerbg" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className={"modal drawer" + (wide ? " wide" : "")} role="dialog" aria-modal="true" aria-labelledby="modaltitle">
        <div className="drawerhead">
          <div>
            {tag && <span className="label modaltag">{tag}</span>}
            <h2 id="modaltitle" className="modaltitle">{title}</h2>
          </div>
          <button type="button" className="iconbtn" aria-label="Close" onClick={onClose} disabled={busy}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default Modal;
