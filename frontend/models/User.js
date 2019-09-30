/**
 * @class
 */
class User {
    /**
     * @type {string}
     */
    username

    /**
     * @type {string}
     */
    photoUrl

    constructor(obj) {
        Object.assign(this, obj)
    }
}

export default User