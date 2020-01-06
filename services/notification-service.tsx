import Firebase, { useFirebase } from "../components/Firebase";
import Collection from "../Collection";
import { createContext, useContext } from "react";

const NotificationContext = createContext(null);

interface NotificationServiceHeader {
  prepareCurrentBrowserForNotifications: () => Promise<any>;
}

export const NotificationProvider = props => {
  const firebase = useFirebase();

  const value: NotificationServiceHeader = {
    prepareCurrentBrowserForNotifications:
      props.prepareCurrentBrowserForNotifications ||
      (() => prepareCurrentBrowserForNotifications(firebase))
  };

  return (
    <NotificationContext.Provider value={value}>
      {props.children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationServiceHeader => {
  return useContext(NotificationContext);
};

const requestPermissions = async () => {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Unable to get permissions.");
  }
};

const prepareCurrentBrowserForNotifications = async (firebase: Firebase) => {
  if (!firebase.messaging) {
    return null;
  }

  const currentUser = firebase.auth.currentUser;
  if (!currentUser) {
    return null;
  }

  if (localStorage.getItem("didSendKey") === "true") {
    return;
  }

  localStorage.setItem("didTrySendingKey", "true");

  firebase.messaging.usePublicVapidKey(process.env.firebaseWebPushKey);
  await requestPermissions();
  const token = await firebase.messaging.getToken();
  const updateDoc = {};
  updateDoc[`notificationTokens.${token}`] = true;
  await firebase.firestore
    .collection(Collection.UserPrivate)
    .doc(currentUser.uid)
    .set(updateDoc, { merge: true });
  localStorage.setItem("didSendKey", "true");
};
