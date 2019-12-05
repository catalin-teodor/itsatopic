const SearchHit = hitDocument => {
  return <p>{hitDocument.hit.username}</p>;
};

export default SearchHit;
