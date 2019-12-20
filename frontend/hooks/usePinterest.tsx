import { useEffect, useState } from "react";

const usePinterest = () => {
  const [didAddPinterest, setDidAddPinterest] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://assets.pinterest.com/js/pinit.js";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
    setDidAddPinterest(true);
    return () => {
      if (didAddPinterest) {
        document.body.removeChild(script);
      }
    };
  }, []);
};

export default usePinterest;
