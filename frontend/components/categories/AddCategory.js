import React, { useState, useContext } from "react";
import Firebase, { FirebaseContext } from "../Firebase";
import Collection from "../../Collection";

const AddCategory = () => {
  const [name, setName] = useState("");
  const [tagLine, setTagLine] = useState("");
  const [tags, setTags] = useState([]);
  const [photoId, setPhotoId] = useState("");
  const [coverId, setCoverId] = useState("");
  const [members, setMembers] = useState([]);

  /**
   * @type {Firebase}
   */
  const firebase = useContext(FirebaseContext);

  const handleTags = value => {
    setTags(JSON.parse(value));
  };

  const handleMembers = value => {
    setMembers(JSON.parse(value));
  };

  const performAddCategory = event => {
    event.preventDefault();
    firebase.firestore
      .collection(Collection.Categories)
      .add({
        name: name,
        tagLine: tagLine,
        tags: tags,
        photoId: photoId,
        coverId: coverId,
        members: members
      })
      .then(function(docRef) {
        console.log("Document written with ID: ", docRef.id);
      })
      .catch(function(error) {
        console.error("Error adding document: ", error);
      });
  };

  return (
    <div>
      <style jsx>
        {`
          input {
            margin: 10px;
          }
        `}
      </style>
      <form onSubmit={performAddCategory} noValidate>
        <label htmlFor="name">Name</label>
        <input
          type="text"
          id="name"
          onChange={event => setName(event.target.value)}
        ></input>
        <br />
        <label htmlFor="tagLine">Tag Line</label>
        <input
          type="text"
          id="tagLine"
          onChange={event => setTagLine(event.target.value)}
        ></input>
        <br />
        <label htmlFor="tags">Tags</label>
        <input
          type="text"
          id="tags"
          onChange={event => handleTags(event.target.value)}
        ></input>
        <br />
        <label htmlFor="photos">Photo</label>
        <input
          type="text"
          id="tags"
          onChange={event => setPhotoId(event.target.value)}
        ></input>
        <br />
        <label htmlFor="cover">Cover</label>
        <input
          type="text"
          id="cover"
          onChange={event => setCoverId(event.target.value)}
        ></input>
        <br />
        <label htmlFor="members">Members</label>
        <input
          type="text"
          id="members"
          onChange={event => handleMembers(event.target.value)}
        ></input>
        <br />
        <button type="submit">Add</button>
      </form>
    </div>
  );
};

export default AddCategory;
