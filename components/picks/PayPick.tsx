import React, { useEffect, useState } from "react";
import DropIn from "braintree-web-drop-in-react";
import { useBraintree } from "../../services/braintree-service";

interface PayPickHeader {
  setInstance: (isntance: any) => any;
}

const PayPick: React.FunctionComponent<PayPickHeader> = ({ setInstance }) => {
  const [clientToken, setClientToken] = useState<string>();

  const braintree = useBraintree();
  const getClientToken = useEffect(() => {
    braintree
      .requestClientKey()
      .then(key => {
        setClientToken(key);
      })
      .catch(e => console.error(e));
  }, []);

  const braintreeOptions = {
    authorization: clientToken,
    vaultManager: true,
    threeDSecure: true,
    card: {
      cardholderName: {
        required: true
      },
      overrides: {
        cvv: {
          maskInput: true
        }
      }
    }
  };
  return (
    <div>
      {clientToken ? (
        <DropIn options={braintreeOptions} onInstance={setInstance}></DropIn>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
};

export default PayPick;
