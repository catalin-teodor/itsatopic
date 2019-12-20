import React, { ReactElement, useEffect, useState } from "react";
import Search from "../search/Search";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { Image } from "cloudinary-react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar, faCompass, faHome } from "@fortawesome/free-solid-svg-icons";
import Button from "../controls/Button";
import { useRouter } from "next/router";

enum HeaderTabs {
  Home,
  Topics,
  Picks
}

const Header = () => {
  const [currentUser, loadingCurrentUser] = useCurrentUser();
  const [optionToHighlight, setOptionToHighlight] = useState(HeaderTabs.Home);
  const router = useRouter();

  const isLoggedIn = !loadingCurrentUser && currentUser;

  useEffect(() => {
    // Determine current route
    const currentRoute = router.route;
    if (currentRoute === "/") {
      setOptionToHighlight(HeaderTabs.Home);
    } else if (currentRoute.startsWith("/topics")) {
      setOptionToHighlight(HeaderTabs.Topics);
    } else if (currentRoute.startsWith("/picks")) {
      setOptionToHighlight(HeaderTabs.Picks);
    } else {
      setOptionToHighlight(null);
    }
  }, [router.route]);

  let userElement: ReactElement;
  if (loadingCurrentUser) {
    // TODO: Loading element?
    userElement = <div></div>;
  } else if (isLoggedIn) {
    const hasProfilePicture = currentUser.photoId && currentUser.photoId !== "";
    userElement = (
      <>
        <Link href="/communities">
          <a className="nav-action nav-action-profile has-image">
            {hasProfilePicture ? (
              <Image
                width="34"
                height="34"
                radius="max"
                publicId={currentUser.photoId}
              />
            ) : (
              <span>{currentUser.username.substring(0, 1)}</span>
            )}
          </a>
        </Link>
        <a href="#" className="nav-action nav-action-notifications">
          {/* TODO: Unhardcode notification count once notification system is in */}
          <span className="notifications-count">0</span>
        </a>
      </>
    );
  } else {
    userElement = (
      <Link href="/login">
        <button className="btn btn-primary">Login</button>
      </Link>
    );
  }

  return (
    <header className="header">
      <div className="container">
        <div className="headerbar">
          <div className="headerbar-nav">
            {/* TODO: Set solid or light icons with pro font */}
            <Link href="/">
              <a
                className={
                  optionToHighlight === HeaderTabs.Home ? "active" : ""
                }
              >
                <FontAwesomeIcon icon={faHome}></FontAwesomeIcon>{" "}
                <span className="hidden-xs">Home</span>
              </a>
            </Link>
            <Link href="/topic">
              <a
                className={
                  optionToHighlight === HeaderTabs.Topics ? "active" : ""
                }
              >
                <FontAwesomeIcon icon={faCompass}></FontAwesomeIcon>{" "}
                <span className="hidden-xs">Topic</span>
              </a>
            </Link>
            <Link href="/pick">
              <a
                className={
                  optionToHighlight === HeaderTabs.Picks ? "active" : ""
                }
              >
                <FontAwesomeIcon icon={faStar}></FontAwesomeIcon>{" "}
                <span className="hidden-xs">Pick</span>
              </a>
            </Link>
          </div>

          <Link href="/">
            <a id="logo" className="headerbar-logo">
              <img src="/img/logo.svg" width="48px" />
            </a>
          </Link>

          <div className="headerbar-user">
            <Search></Search>
            {userElement}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
