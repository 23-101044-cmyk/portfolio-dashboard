// big uppercase title with a serif word, like the portfolio pages
function PageHead({ tag, title, serif, text, children }) {
  return (
    <header className="pagehead">
      <div>
        {tag && <span className="label acc">{tag}</span>}
        <h1 className="title">{title} {serif && <span className="serif acc">{serif}</span>}</h1>
        {text && <p className="sub pagetext">{text}</p>}
      </div>
      {children && <div className="pageactions">{children}</div>}
    </header>
  );
}

export default PageHead;
