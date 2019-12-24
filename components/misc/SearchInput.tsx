import React from "react";
import { connectSearchBox } from "react-instantsearch-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";

const SearchInput = ({ currentRefinement, refine }) => {
  return (
    <div className="search-wrapper hidden-sm hidden-xs">
      <input
        value={currentRefinement}
        onChange={event => refine(event.target.value)}
        aria-label="Search"
        type="text"
        name="s"
        placeholder="Search"
      />
      <label className="search-icon">
        <FontAwesomeIcon icon={faSearch}></FontAwesomeIcon>{" "}
      </label>
    </div>

    // <div className={classes.search}>
    //   <div className={classes.searchIcon}>
    //     <SearchIcon />
    //   </div>
    //   <InputBase
    //     placeholder="Search…"
    //     value={currentRefinement}
    //     onChange={event => refine(event.target.value)}
    //     classes={{
    //       root: classes.inputRoot,
    //       input: classes.inputInput
    //     }}
    //     inputProps={{ "aria-label": "search" }}
    //   />
    // </div>
  );
};

export default connectSearchBox(SearchInput);
