import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as sendgrid from "@sendgrid/mail";
import { Collection } from "./collection";
import { NotificationModel } from "../models/notification";

sendgrid.setApiKey(functions.config().sendgrid.api_key);

export const sendMailNotifications = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  const notificationData = snapshot.data() as NotificationModel;
  if (!notificationData) {
    return null;
  }

  try {
    const targetId = notificationData.targetUserId;

    const userPrivateRef = admin
      .firestore()
      .collection(Collection.UserPrivate)
      .doc(targetId);

    const userPrivateDoc = await userPrivateRef.get();
    const userPrivateData = userPrivateDoc.data();
    if (!userPrivateData) {
      return null;
    }

    if (!userPrivateData.notifications) {
      return null;
    }

    const promises: Promise<any>[] = [];

    if (userPrivateData.notifications.email) {
      const userEmail = userPrivateData.email as string;

      const mailPromise = sendgrid.send({
        from: "team@itsatopic.com",
        to: userEmail,
        subject: notificationData.title,
        text: notificationData.body
      });
      promises.push(mailPromise);
    }

    if (userPrivateData.notifications.push) {
      const subPath = notificationData.relatedObjectPath.replace(
        "categories",
        "communities"
      );
      const url = "https://itsatopic.com/" + subPath;

      if (userPrivateData.notificationKeys) {
        const keys = Object.keys(userPrivateData.notificationKeys);
        keys.forEach(key => {
          const notificationPromise = admin.messaging().send({
            notification: {
              body: notificationData.body,
              title: notificationData.title,
              imageUrl: "https://itsatopic.com/apple-touch-icon.png"
            },
            webpush: {
              fcmOptions: {
                link: url
              }
            },
            token: key,
            data: {
              path: notificationData.relatedObjectPath,
              type: notificationData.relatedObjectType
            }
          });
          promises.push(notificationPromise);
        });
      }
    }

    return Promise.all(promises);
  } catch (e) {
    console.error(e);
    return null;
  }
};
