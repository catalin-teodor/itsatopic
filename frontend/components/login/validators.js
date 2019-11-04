import isEmail from "validator/lib/isEmail";

const isValidEmail = email => {
  if (!email) {
    return false;
  }
  return isEmail(email.trim());
};

const isValidPassword = password => {
  if (!password) {
    return false;
  }
  return password.length > 7;
};

const isValidName = name => {
  if (!name) {
    return false;
  }
  return name.length >= 2;
};

const isValidUsername = username => {
  // TODO: Filter out obsecene words
  return username.length > 3 && !username.includes(" ");
};

export { isValidEmail, isValidPassword, isValidUsername, isValidName };
