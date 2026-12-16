import Hero from "../sections/Hero";
import Sec1 from "../sections/Sec1";
import Sec2 from "../sections/Sec2";
import Sec3 from "../sections/Sec3";
import Sec4 from "../sections/Sec4";
import Sec5 from "../sections/Sec5";
import Sec6 from "../sections/Sec6";

function Home() {
  return (
    <div className="homepage">
      <Hero />
      <Sec1 />
      <Sec2 />
      <Sec3 />
      <Sec4 />
      <Sec5 />
      <Sec6 />
    </div>
  );
}

export default Home;
