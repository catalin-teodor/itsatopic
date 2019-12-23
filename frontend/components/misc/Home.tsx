import Link from "next/link";
import { CSSProperties } from "react";

const Home = () => {
  const rowStyle: CSSProperties = {
    display: "flex",
    justifyContent: "center"
  };

  return (
    <div>
      <div
        style={{
          backgroundColor: "#efefef",
          paddingTop: 60,
          paddingBottom: 60
        }}
      >
        <div className="container">
          <div className="row" style={rowStyle}>
            <h2
              id="home-first-header"
              className="text-center"
              style={{ marginTop: 20, marginBottom: 20 }}
            >
              Discover the best products on It's a topic, curated by a community
              with great taste.
            </h2>
          </div>
          <div className="row" style={rowStyle}>
            <h3
              className="text-center"
              style={{ marginBottom: 20, width: "60%" }}
            >
              Picks feature beautiful and functional products that you can
              actually buy. We bring the best prices to the products you love.
            </h3>
          </div>
          <div className="row" style={rowStyle}>
            <div className="col-md-4 col-sm-12">
              {/* TODO: Add picks here */}
            </div>
          </div>
        </div>
      </div>
      <div
        className="home-second-section"
        style={{ paddingTop: 80, paddingBottom: 80 }}
      >
        <div className="container" style={{ paddingLeft: 80 }}>
          <div className="row">
            <h2>A community with taste.</h2>
          </div>
          <div className="row">
            <h3 style={{ width: "80%" }}>
              Follow people whose taste you trust and make better purchasing
              decisions by seeing what the community likes.
            </h3>
          </div>
        </div>
      </div>
      <div
        style={{
          backgroundColor: "#efefef",
          paddingTop: 60,
          paddingBottom: 60
        }}
      >
        <div className="container">
          <div className="row" style={rowStyle}>
            <h2 className="text-center" id="home-second-header">
              Collect, like and share the products you love.
            </h2>
          </div>
          <div className="row" style={rowStyle}>
            <h3
              className="text-center"
              id="home-third-header"
              style={{ marginTop: 20, marginBottom: 20 }}
            >
              On Topic, you can like things you think are great and make
              collections of products. For example, a selection of must-read
              comic books or the things you need for your new apartment.
            </h3>
          </div>
          {/* TODO: Add pick here */}
        </div>
      </div>
      <div
        style={{
          backgroundColor: "#cccccc",
          paddingTop: 80,
          paddingBottom: 80,
          paddingLeft: 30
        }}
      >
        <div className="container" style={{ paddingLeft: 20 }}>
          <div className="row">
            <h1 className="h2" style={{ marginTop: 40, marginBottom: 20 }}>
              Live beautifully.
            </h1>
            <h3 style={{ marginTop: 40, marginBottom: 40 }}>
              <Link href="/register">
                <a className="home-signup-cta">Sign up</a>
              </Link>{" "}
              to find and collect products.
            </h3>
            <button
              style={{ width: 200, height: 50 }}
              className="btn btn-primary"
            >
              Start exploring
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
