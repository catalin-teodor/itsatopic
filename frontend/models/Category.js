/**
 * @class
 */
class Category {
  /**
   * @type {string}
   */
  name;

  /**
   * @type {string}
   */
  photoUrl;

  constructor(obj) {
    Object.assign(this, obj);
  }
}

export default Category;
