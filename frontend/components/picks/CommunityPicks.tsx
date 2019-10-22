import React, { useCallback, useState } from "react";
import NewPick from "./NewPick";
import { PickProvider } from "../../services/pick-service";
import PickList from "./PickList";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";

interface CommunityPicksProps {
  category: string;
}

const CommunityPicks: React.FunctionComponent<CommunityPicksProps> = props => {
  const [shouldAdd, setShouldAdd] = useState(false);
  const [canCreatePick] = usePermissions(UserRole.Moderator);

  const newPick = useCallback(() => {
    setShouldAdd(true);
  }, [setShouldAdd]);

  const cancelAddingPick = useCallback(() => {
    setShouldAdd(false);
  }, [setShouldAdd]);

  return (
    <PickProvider>
      {shouldAdd ? (
        <NewPick category={props.category} cancelCallback={cancelAddingPick} />
      ) : (
        <div>
          {canCreatePick ? <button onClick={newPick}>New pick</button> : <></>}
          <PickList category={props.category} />
        </div>
      )}
    </PickProvider>
  );
};

export default CommunityPicks;
