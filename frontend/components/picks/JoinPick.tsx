import React, { useState, useEffect, useCallback } from "react";
import { useFirebase } from "../Firebase";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useDocument } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { usePick } from "../../services/pick-service";
import { PickModel } from "../../models/pick";
import { AddressModel } from "../../models/address";
import PayPick from "./PayPick";
import AddressList from "../profile/AddressList";
import { useBraintree } from "../../services/braintree-service";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from "@material-ui/core";
import ItsaTopicButton from "../misc/ItsaTopicButton";
import { useAuthState } from "react-firebase-hooks/auth";
interface JoinPickHeader {
  category: string;
  id: string;
}

const JoinPick = (props: JoinPickHeader) => {
  const firebase = useFirebase();
  const pickService = usePick();
  const braintreeProvider = useBraintree();
  const [pick, setPick] = useState<PickModel>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentUserIsInPick, setCurrentUserIsInPick] = useState(false);
  const [currentUser, loadingCurrentUser, errorCurrentUser] = useCurrentUser();
  const [billingAddress, setBillingAddress] = useState<AddressModel>();
  const [shippingAddress, setShippingAddress] = useState<AddressModel>();
  const [braintreeInstance, setBraintreeInstance] = useState();

  const [pickDoc, loadingPick, pickError] = useDocument(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .doc(props.id)
  );

  const [authState] = useAuthState(firebase.auth);

  useEffect(() => {
    if (loadingPick || pickError) {
      return;
    }
    const pick = pickService.getPick(pickDoc);
    setPick(pick);

    let currentUserIsInPick = false;
    if (authState) {
      currentUserIsInPick = pick.joined && pick.joined[authState.uid];
    }

    setCurrentUserIsInPick(currentUserIsInPick);
  }, [pickDoc]);

  const joinPick = useCallback(async () => {
    if (!braintreeInstance) {
      return;
    }
    try {
      const { nonce } = await braintreeInstance.requestPaymentMethod({
        threeDSecure: {
          amount: 1
        }
      });
      await braintreeProvider.joinPick(
        nonce,
        pick.id,
        pick.category,
        billingAddress.id,
        shippingAddress.id
      );
    } catch (e) {
      alert("There was an error in joining the pick.");
      // TODO: Show error for instance
    } finally {
      setDialogOpen(false);
    }
  }, [braintreeInstance]);

  const leavePick = () => {
    // TODO: Prompt instead of leaving directly
    braintreeProvider.leavePick(pick.id, pick.category);
  };

  if (loadingPick || !pickDoc || !pick) {
    return <p>Loading...</p>;
  }

  if (pickError) {
    return <p>Error loading the user!</p>;
  }

  if (loadingCurrentUser) {
    return <p>Loading...</p>;
  }

  if (!authState) {
    return <></>;
  }

  return (
    <div>
      {currentUserIsInPick ? (
        <button
          className="btn btn-primary pick-collect-button"
          onClick={leavePick}
        >
          Uncollect
        </button>
      ) : (
        <button
          className="btn btn-primary pick-collect-button"
          onClick={() => setDialogOpen(true)}
        >
          Collect
        </button>
      )}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        aria-labelledby="join-dialog-title"
      >
        <DialogTitle id="join-dialog-title">Join {pick.name}</DialogTitle>
        <DialogContent>
          <h2>Billing Address:</h2>
          <AddressList
            userId={currentUser.id}
            didSelect={setBillingAddress}
          ></AddressList>
          <h2>Shipping Address:</h2>
          <AddressList
            userId={currentUser.id}
            didSelect={setShippingAddress}
          ></AddressList>
          <h2>Card:</h2>
          <PayPick setInstance={setBraintreeInstance} />
        </DialogContent>
        <DialogActions>
          <ItsaTopicButton
            autoFocus
            disabled={!braintreeInstance}
            onClick={joinPick}
          >
            Join
          </ItsaTopicButton>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default JoinPick;
