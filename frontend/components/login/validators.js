import isEmail from 'validator/lib/isEmail'

const isValidEmail = (email) => {
    if (!email) {
        return false;
    }
    return isEmail(email.trim());
}

const isValidPassword = (password) => {
    if (!password) {
        return false;
    }
    return password.length > 7;
}

const isValidUsername = (username) => {
    // TODO:: Decide on username constraint logic
    return username.length > 3 &&
        !username.includes(' ')
}

export { isValidEmail, isValidPassword, isValidUsername }
