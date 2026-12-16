import PageHead from "../components/PageHead";
import Btn from "../components/Btn";

function NotFound() {
  return (
    <div className="pagecont">
      <PageHead title="Page not" serif="found" text="This page doesn't exist.">
        <div><Btn to="/" label="Back home" page="Home" /></div>
      </PageHead>
    </div>
  );
}

export default NotFound;
