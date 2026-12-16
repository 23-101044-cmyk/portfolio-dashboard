// image box: shows the real picture when there is one, otherwise a coloured placeholder
function PhImg({ label, color = 1, src, alt, className = "", style, onEnter }) {
  return (
    <div className={`phimg c${color} ${className}`} style={style} onPointerEnter={onEnter}>
      {src ? <img src={src} alt={alt || label} loading="lazy" /> : (
        <>
          <b className="label phtop">Image</b>
          <span className="label phbottom">{label}</span>
        </>
      )}
    </div>
  );
}

export default PhImg;
