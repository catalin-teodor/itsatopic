import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import AddressEntry from "./AddressEntry";
import { AddressModel } from "../../models/address";
import {
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel
} from "@material-ui/core";
import { useState, useCallback } from "react";

interface AddressListHeader {
  userId: string;
  didSelect?: (address: AddressModel) => any;
}

const AddressList: React.FunctionComponent<AddressListHeader> = ({
  userId,
  didSelect
}) => {
  const [selectedIndex, setSelectedIndex] = useState<string>();
  const [shouldDisplayNewAddress, displayNewAddress] = useState(false);
  const [country, setCountry] = useState("");
  const [locality, setLocality] = useState("");
  const [region, setRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [streetAddress, setStreetAdress] = useState("");

  const firebase = useFirebase();
  const [addressList, loadingAddresses, addressError] = useCollection(
    firebase.firestore
      .collection(Collection.Users)
      .doc(userId)
      .collection(Collection.Addresses)
  );

  const saveAddress = useCallback(() => {
    const ref = firebase.firestore
      .collection(Collection.Users)
      .doc(userId)
      .collection(Collection.Addresses)
      .doc();

    ref.set({
      id: ref.id,
      country,
      locality,
      region,
      postalCode,
      streetAddress
    });
    displayNewAddress(false);
  }, [
    country,
    locality,
    region,
    postalCode,
    streetAddress,
    userId,
    firebase,
    displayNewAddress
  ]);

  const didSelectItem = (address: AddressModel) => {
    setSelectedIndex(address.id);
    if (didSelect) {
      didSelect(address);
    }
  };

  if (loadingAddresses) {
    return <p>Loading addresses...</p>;
  }

  if (addressError) {
    return <p>Error loading addresses</p>;
  }

  const addressElements = addressList.docs.map(addressDoc => {
    const address = addressDoc.data() as AddressModel;
    if (!selectedIndex) {
      didSelectItem(address);
    }
    return didSelect ? (
      <FormControlLabel
        key={addressDoc.id}
        value={JSON.stringify(address)}
        checked={selectedIndex === addressDoc.id}
        control={<Radio />}
        label={`${address.streetAddress}, ${address.locality}, ${address.region}, ${address.country}, ${address.postalCode}`}
      ></FormControlLabel>
    ) : (
      <AddressEntry
        userId={userId}
        key={addressDoc.id}
        address={address}
      ></AddressEntry>
    );
  });

  return (
    <div>
      <RadioGroup
        onChange={event => didSelectItem(JSON.parse(event.target.value))}
      >
        {addressElements}
      </RadioGroup>
      {shouldDisplayNewAddress ? (
        <div>
          <div className="input-group">
            <label htmlFor="country">Country</label>
            <input
              id="country"
              className="form-control"
              value={country}
              required
              onChange={event => setCountry(event.target.value)}
            ></input>
          </div>

          <div className="input-group">
            <label htmlFor="locality">Locality</label>
            <input
              id="locality"
              value={locality}
              className="form-control"
              required
              onChange={event => setLocality(event.target.value)}
            ></input>
          </div>
          <div className="input-group">
            <label htmlFor="region">Region</label>
            <input
              id="region"
              value={region}
              className="form-control"
              required
              onChange={event => setRegion(event.target.value)}
            ></input>
          </div>
          <div className="input-group">
            <label htmlFor="postalCode">Postal Code</label>
            <input
              id="postalCode"
              value={postalCode}
              className="form-control"
              required
              onChange={event => setPostalCode(event.target.value)}
            ></input>
          </div>
          <div className="input-group">
            <label htmlFor="streetAddress">Street address</label>
            <input
              id="streetAdress"
              value={streetAddress}
              required
              className="form-control"
              onChange={event => setStreetAdress(event.target.value)}
            ></input>
          </div>
          <button
            style={{ marginTop: 10 }}
            className="btn btn-primary"
            onClick={saveAddress}
          >
            Save
          </button>
        </div>
      ) : (
        <button
          className="btn btn-primary"
          onClick={() => displayNewAddress(true)}
        >
          New address
        </button>
      )}
    </div>
  );
};

export default AddressList;
