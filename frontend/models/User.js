/**
 * @class
 */
class User {
  /**
   * @type {string}
   */
  username;

  /**
   * @type {string}
   */
  photoId;

  constructor(obj) {
    Object.assign(this, obj);
  }
}

export default User;
