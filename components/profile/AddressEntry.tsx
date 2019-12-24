import { AddressModel } from "../../models/address";
import { useFirebase } from "../Firebase";
import { useCallback } from "react";
import Collection from "../../Collection";

interface AddressEntryHeader {
  userId: string;
  address: AddressModel;
}

const AddressEntry: React.FunctionComponent<AddressEntryHeader> = ({
  address,
  userId
}) => {
  const firebase = useFirebase();
  const deleteAddress = useCallback(() => {
    firebase.firestore
      .collection(Collection.Users)
      .doc(userId)
      .collection(Collection.Addresses)
      .doc(address.id)
      .delete();
  }, [address, userId, firebase]);

  return (
    <div style={{ marginTop: 10 }}>
      <span>
        {address.streetAddress}, {address.locality}, {address.region},{" "}
        {address.country}, {address.postalCode}
      </span>
      <button
        style={{ marginLeft: 10 }}
        className="btn btn-primary"
        onClick={deleteAddress}
      >
        X
      </button>
    </div>
  );
};

export default AddressEntry;
