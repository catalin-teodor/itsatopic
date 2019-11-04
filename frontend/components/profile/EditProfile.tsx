import React from "react";
import { CategoryList } from "./CategoryList";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useFirebase } from "../Firebase";
import AddressList from "./AddressList";
import { TextField } from "@material-ui/core";

const EditProfile: React.FunctionComponent = () => {
  const firebase = useFirebase();
  const [currentUser, loadingCurrentUser] = useCurrentUser();

  if (loadingCurrentUser) {
    return <p>Loading...</p>;
  }
  if (!currentUser) {
    return <p>Error loading current user</p>;
  }

  return (
    <div>
      <CategoryList></CategoryList>
      <h2>Addresses:</h2>
      <AddressList userId={currentUser.id}></AddressList>

      {/* <label htmlFor="email">Email address</label>
        <TextField
          type="email"
          id="email"
          onBlur={emailFocusHandler}
          placeholder="E-mail"
          className={!emailHasBeenFocused || isValidEmail(email) ? "" : "error"}
          onChange={event => setEmail(event.target.value)}
        ></TextField>
        <label htmlFor="username">Username</label>
    
        <label htmlFor="password">Password</label>
        <TextField
          type="password"
          id="password"
          className={
            !passwordHasBeenFocused || isValidPassword(password) ? "" : "error"
          }
          onBlur={passwordFocusHandler}
          placeholder="Password"
          onChange={event => setPassword(event.target.value)}
        ></TextField>
        <label htmlFor="firstName">First name</label>
        <TextField
          type="text"
          id="firstName"
          className={
            !firstNameHasBeenFocused || isValidName(firstName) ? "" : "error"
          }
          onBlur={firstNameFocusHandler}
          placeholder="First Name"
          value={firstName}
          onChange={event => setFirstName(event.target.value)}
        ></TextField>
        <label htmlFor="lastName">Last name</label>
        <TextField
          type="text"
          id="lastName"
          className={
            !lastNameHasBeenFocused || isValidName(lastName) ? "" : "error"
          }
          onBlur={lastNameFocusHandler}
          placeholder="Last Name"
          value={lastName}
          onChange={event => setLastName(event.target.value)}
        ></TextField> */}
    </div>
  );
};

export default EditProfile;
