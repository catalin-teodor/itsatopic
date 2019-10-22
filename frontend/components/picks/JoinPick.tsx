import React, { useState, useEffect, useCallback } from "react";
import { useFirebase } from "../Firebase";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useCollection, useDocument } from "react-firebase-hooks/firestore";
import Link from "next/link";
import Collection from "../../Collection";
import { usePick } from "../../services/pick-service";
import { PickModel } from "../../models/pick";
import { AdressModel } from "../../models/adress";
import { CardModel } from "../../models/card";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import FormHelperText from "@material-ui/core/FormHelperText";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import FormControl from "@material-ui/core/FormControl";
import FormLabel from "@material-ui/core/FormLabel";

import { TextField } from "@material-ui/core";
interface JoinPickHeader {
  category: string;
  id: string;
}

const JoinPick = (props: JoinPickHeader) => {
  const firebase = useFirebase();
  const pickService = usePick();
  const [pick, setPick] = useState<PickModel>(null);
  const [currentUser, loadingCurrentUser, errorCurrentUser] = useCurrentUser();
  const [adress, setAdress] = useState("");
  const [card, setCard] = useState("");

  const [country, setCountry] = useState("");
  const [locality, setLocality] = useState("");
  const [region, setRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [streetAdress, setStreetAdress] = useState("");

  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [expireMonth, setExpireMonth] = useState("");
  const [expireYear, setExpireYear] = useState("");
  const [ccv, setCcv] = useState("");

  const [pickDoc, loadingPick, pickError] = useDocument(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .doc(props.id)
  );

  const submitAdress = useCallback(
    event => {
      event.preventDefault();
      const adressRef = firebase.firestore
        .collection(Collection.Users)
        .doc(currentUser.id)
        .collection(Collection.Adresses)
        .doc();
      const adress: AdressModel = {
        country: country,
        locality: locality,
        region: region,
        postalCode: postalCode,
        streetAdress: streetAdress
      };
      adressRef.set(adress);
    },
    [country, locality, region, postalCode, streetAdress]
  );

  const submitCard = useCallback(
    event => {
      event.preventDefault();
      const cardRef = firebase.firestore
        .collection(Collection.Users)
        .doc(currentUser.id)
        .collection(Collection.Cards)
        .doc();
      const card: CardModel = {
        name: name,
        number: number,
        expireDate: expireMonth + "/" + expireYear,
        ccv: ccv
      };
      cardRef.set(card);
    },
    [name, number, expireMonth, expireYear, ccv]
  );

  useEffect(() => {
    if (loadingPick || pickError) {
      return;
    }
    const pick = pickService.getPick(pickDoc);
    setPick(pick);
  }, [pickDoc]);

  const [adresses, loadingAdresses, adressesError] = useCollection(
    currentUser
      ? firebase.firestore
          .collection(Collection.Users)
          .doc(currentUser.id)
          .collection(Collection.Adresses)
      : null
  );
  const [cards, loadingCards, cardsError] = useCollection(
    currentUser
      ? firebase.firestore
          .collection(Collection.Users)
          .doc(currentUser.id)
          .collection(Collection.Cards)
      : null
  );

  if (loadingPick || !pickDoc || !pick) {
    return <p>Loading...</p>;
  }

  if (pickError) {
    return <p>Error loading the user!</p>;
  }

  return (
    <div>
      <h1>Join {pick.name}</h1>
      <h2>Adress:</h2>{" "}
      <RadioGroup aria-label="adress" name="adress">
        {adresses
          ? adresses.docs.map((adress, index) => {
              let data = adress.data();
              return (
                <FormControlLabel
                  value={index}
                  control={<Radio />}
                  label={data.streetAdress}
                />
              );
            })
          : ""}
      </RadioGroup>
      <form noValidate autoComplete="off" onSubmit={submitAdress}>
        <TextField
          id="country"
          label="Country"
          value={country}
          required
          onChange={event => setCountry(event.target.value)}
        ></TextField>
        <TextField
          id="locality"
          label="Locality"
          value={locality}
          required
          onChange={event => setLocality(event.target.value)}
        ></TextField>
        <TextField
          id="region"
          label="Region"
          value={region}
          required
          onChange={event => setRegion(event.target.value)}
        ></TextField>
        <TextField
          id="postalCode"
          label="Postal Code"
          value={postalCode}
          required
          onChange={event => setPostalCode(event.target.value)}
        ></TextField>
        <TextField
          id="streetAdress"
          label="Street Adress"
          value={streetAdress}
          required
          onChange={event => setStreetAdress(event.target.value)}
        ></TextField>
        <button>Add new adress</button>
      </form>
      <h2>Card:</h2>
      <RadioGroup aria-label="card" name="card">
        {cards
          ? cards.docs.map((card, index) => {
              let data = card.data();
              return (
                <FormControlLabel
                  value={index}
                  control={<Radio />}
                  label={data.number}
                />
              );
            })
          : ""}
      </RadioGroup>
      <form noValidate autoComplete="off" onSubmit={submitCard}>
        <TextField
          id="name"
          label="Name"
          value={name}
          required
          onChange={event => setName(event.target.value)}
        ></TextField>
        <TextField
          id="number"
          label="Number"
          value={number}
          required
          onChange={event => setNumber(event.target.value)}
        ></TextField>
        <TextField
          id="expireMonth"
          label="Expire Month"
          value={expireMonth}
          required
          onChange={event => setExpireMonth(event.target.value)}
        ></TextField>
        <TextField
          id="expireYear"
          label="Expire Year"
          value={expireYear}
          required
          onChange={event => setExpireYear(event.target.value)}
        ></TextField>
        <TextField
          id="ccv"
          label="CCV"
          value={ccv}
          required
          onChange={event => setCcv(event.target.value)}
        ></TextField>
        <button>Add new Card</button>
      </form>
      <br></br>
      <button>Join</button>
    </div>
  );
};

export default JoinPick;
