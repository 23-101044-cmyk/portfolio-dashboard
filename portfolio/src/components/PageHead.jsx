import TiltText from "./TiltText";

// big title at the top of every inner page
function PageHead({ title, serif, text, children }) {
  return (
    <section className="pagehead paperband" data-t="0" data-r="1">
      <h1 className="bigtitle"><TiltText text={title} /> <span className="serif acc">{serif}</span></h1>
      {text && <p className="bodytxt">{text}</p>}
      {children}
    </section>
  );
}

export default PageHead;
