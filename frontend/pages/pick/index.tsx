import React from "react";
import { NextPage } from "next";
import { UserProvider } from "../../services/user-service";
import { PickProvider } from "../../services/pick-service";
import PickHome from "../../components/picks/PickHome";

const PickPage: NextPage = () => {
  return (
    <UserProvider>
      <PickProvider>
        <PickHome />
      </PickProvider>
    </UserProvider>
  );
};

export default PickPage;
