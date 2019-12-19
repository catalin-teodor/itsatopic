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
    <div>
      <span>
        {address.streetAddress}, {address.locality}, {address.region},{" "}
        {address.country}, {address.postalCode}
      </span>
      <button onClick={deleteAddress}>X</button>
    </div>
  );
};

export default AddressEntry;
