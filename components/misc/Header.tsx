import React, { ReactElement, useEffect, useState, useCallback } from "react";
import Search from "../search/Search";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { Image } from "cloudinary-react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faStar,
  faCompass,
  faHome,
  faSignOutAlt,
  faUsers,
  faUserEdit,
  faThList
} from "@fortawesome/free-solid-svg-icons";
import { useRouter } from "next/router";
import { MenuItem, Menu } from "@material-ui/core";
import { useUser } from "../../services/user-service";
import { useNotifications } from "../../services/notification-service";

enum HeaderTabs {
  Home,
  Topics,
  Picks,
  Communities
}

const Header = () => {
  const [currentUser, loadingCurrentUser] = useCurrentUser();
  const [optionToHighlight, setOptionToHighlight] = useState(HeaderTabs.Home);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);

  const router = useRouter();
  const notificationService = useNotifications();
  const userService = useUser();

  const isLoggedIn = !loadingCurrentUser && currentUser;

  const logout = useCallback(() => {
    userService.signOut();
    setUserMenuAnchor(null);
  }, [userService]);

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

  useEffect(() => {
    // Request notificaiton permissions
    notificationService.prepareCurrentBrowserForNotifications();
  }, []);

  let userElement: ReactElement;
  if (loadingCurrentUser) {
    // TODO: Loading element?
    userElement = <div></div>;
  } else if (isLoggedIn) {
    const hasProfilePicture = currentUser.photoId && currentUser.photoId !== "";
    userElement = (
      <>
        <button
          onClick={event => setUserMenuAnchor(event.currentTarget)}
          className="normalize-button nav-action nav-action-profile has-image"
        >
          {hasProfilePicture ? (
            <Image
              width="34"
              gravity="faces"
              height="34"
              radius="max"
              crop="fit"
              publicId={currentUser.photoId}
            />
          ) : (
            <span>{currentUser.username.substring(0, 1)}</span>
          )}
        </button>
        <Menu
          style={{ marginTop: 30 }}
          open={Boolean(userMenuAnchor)}
          anchorEl={userMenuAnchor}
          keepMounted
          onClose={() => setUserMenuAnchor(null)}
        >
          <MenuItem onClick={() => setUserMenuAnchor(null)}>
            <Link href="/communities/edit">
              <div>
                <FontAwesomeIcon style={{ marginRight: 10 }} icon={faThList} />
                Edit communities
              </div>
            </Link>
          </MenuItem>
          <Link href="/profile">
            <MenuItem onClick={() => setUserMenuAnchor(null)}>
              <>
                <FontAwesomeIcon
                  style={{ marginRight: 10 }}
                  icon={faUserEdit}
                />
                Edit profile
              </>
            </MenuItem>
          </Link>
          <MenuItem onClick={logout}>
            <FontAwesomeIcon style={{ marginRight: 10 }} icon={faSignOutAlt} />
            Logout
          </MenuItem>
        </Menu>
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
            <Link href="/communities">
              <a
                className={
                  optionToHighlight === HeaderTabs.Communities ? "active" : ""
                }
              >
                <FontAwesomeIcon icon={faUsers}></FontAwesomeIcon>{" "}
                <span className="hidden-xs">Communities</span>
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
