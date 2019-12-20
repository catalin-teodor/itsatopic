import { useEffect } from "react";

const useFacebook = () => {
  useEffect(() => {
    (window as any).fbAsyncInit = function() {
      (window as any).FB.init({
        appId: process.env.facebookAppId,
        autoLogAppEvents: true,
        xfbml: true,
        version: "v5.0"
      });
    };

    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
      delete (window as any).fbAsyncInit;
    };
  }, []);
};

export default useFacebook;
