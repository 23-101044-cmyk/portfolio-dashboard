import { useEffect, useRef, useState } from "react";
import { mountModel } from "../lib/model3d";
import { reduced } from "../hooks/useFrame";
import "./ModelViewer.css";

// a 3D model you can drag to turn and scroll to zoom; shows the render until it has loaded
function ModelViewer({ src, poster, alt }) {
  const boxRef = useRef(null);
  const [state, setState] = useState("loading");

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !src) return;
    setState("loading");
    return mountModel(box, src, {
      interactive: true,
      spin: !reduced(),
      onReady: () => setState("ready"),
      onError: () => setState("error"),
    });
  }, [src]);

  return (
    <figure className={"modelview " + state} aria-label={alt}>
      <div className="modelbox" ref={boxRef} />
      {poster && <img className="modelposter" src={poster} alt="" aria-hidden="true" />}
      <figcaption className="label modelhint">
        {state === "loading" ? "Loading 3D model…" : state === "error" ? "The 3D model couldn't load" : "Drag to turn · scroll to zoom"}
      </figcaption>
    </figure>
  );
}

export default ModelViewer;
