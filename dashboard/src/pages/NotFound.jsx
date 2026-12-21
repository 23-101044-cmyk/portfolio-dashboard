import { Link } from "react-router-dom";
import "../components/CrudPage.css";

function NotFound() {
  return (
    <div className="emptybox panel">
      <span className="script">oops</span>
      <h1 className="title">Page <span className="serif acc">not found</span></h1>
      <p>This part of the dashboard doesn't exist.</p>
      <Link className="btn small" to="/">Back to overview</Link>
    </div>
  );
}

export default NotFound;
