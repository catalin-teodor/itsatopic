import Link from "next/link";
import InstagramIcon from "@material-ui/icons/Instagram";
import FacebookIcon from "@material-ui/icons/Facebook";

const Footer = () => {
  return (
    <div className="container">
      <div
        className="d-flex"
        style={{ justifyContent: "space-between", marginTop: 40 }}
      >
        <div>
          <p style={{ marginBottom: 20, fontSize: 16 }}>
            Discover the best products on itsatopic,
            <br />
            cureated by a community with great taste.
          </p>

          <div style={{ marginBottom: 20 }}>
            <Link href="/terms">
              <a style={{ marginRight: 15 }}>Terms</a>
            </Link>
            <Link href="/return_policy">
              <a style={{ marginRight: 15 }}>Return policy</a>
            </Link>
            <Link href="/privacy_policy">
              <a>Privacy policy</a>
            </Link>
          </div>

          <p style={{ marginBottom: 20 }}>
            © 2019 itsatopic.com. All rights reserved.
          </p>
        </div>
        <div>
          {/* TODO: Readd icons when we have profiles */}
          {/* <InstagramIcon className="footer-icon" />
          <FacebookIcon className="footer-icon" /> */}
        </div>
      </div>
    </div>
  );
};

export default Footer;
