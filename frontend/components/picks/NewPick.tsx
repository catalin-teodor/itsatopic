import React, { useCallback, useState } from "react";
import TextField from "@material-ui/core/TextField";
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker
} from "@material-ui/pickers";
import MomentUtils from "@date-io/moment";
import moment, { Moment } from "moment";
import {
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Button,
  DialogActions,
  DialogContent,
  Dialog,
  DialogTitle,
  Typography
} from "@material-ui/core";
import { EditorState } from "draft-js";
import MUIRichTextEditor from "mui-rte";
import { InstantSearch } from "react-instantsearch-dom";
import { usePick } from "../../services/pick-service";
import { Currency } from "../../models/pick";
import { useRouter } from "next/router";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";
import algoliasearch from "algoliasearch/lite";
import Autocomplete from "../Autocomplete";
import ItsaTopicButton from "../misc/ItsaTopicButton";

interface NewPickHeader {
  category: string;
}

const NewPick: React.FunctionComponent<NewPickHeader> = props => {
  const [endDate, setEndDate] = useState(new Date());
  const [priceCurrency, setPriceCurrency] = useState(Currency.USD);
  const [priceValue, setPriceValue] = useState("0");
  const [minimumNumberValue, setMinimumNumberValue] = useState("0");
  const [name, setName] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [photos, setPhotos] = useState([] as string[]);
  const [showPick, setShowPick] = useState(false);
  const [descriptionEditorState, setDescriptionEditorState] = useState(
    EditorState.createEmpty()
  );

  const [nameHasError, setNameHasError] = useState(false);
  const [descriptionHasError, setDescriptionHasError] = useState(false);
  const [priceHasError, setPriceHasError] = useState(false);
  const [endDateHasError, setEndDateHasError] = useState(false);
  const [photosHaveError, setPhotosHaveError] = useState(false);
  const [vendorHasError, setVendorHasError] = useState(false);
  const [minimumNumberHasError, setMinimumNumberHasError] = useState(false);

  const pickService = usePick();
  const router = useRouter();

  //#region Change handlers

  const changeName = useCallback(
    (data: React.ChangeEvent<HTMLInputElement>) => {
      setName(data.target.value);
    },
    [setName]
  );

  const changeEditorState = useCallback(
    (state: EditorState) => {
      setDescriptionEditorState(state);
      blurDescription();
    },
    [descriptionEditorState]
  );

  const changeEndDate = useCallback(
    (date: Moment) => {
      let hasError: boolean = false;
      if (date) {
        setEndDate(date.toDate());
      } else {
        hasError = true;
      }
      setEndDateHasError(hasError);
      return hasError;
    },
    [setEndDate]
  );

  const selectCurrency = useCallback(
    (event: React.ChangeEvent<{ value: string }>) => {
      setPriceCurrency(event.target.value as Currency);
    },
    [setPriceCurrency]
  );

  const changePrice = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setPriceValue(event.target.value);
    },
    [setPriceValue]
  );

  const changeMinimumNumber = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setMinimumNumberValue(event.target.value);
    },
    [setMinimumNumberValue]
  );

  //#endregion

  //#region Blur handlers

  const blurName = useCallback(() => {
    let hasError: boolean = false;
    if (name.trim().length < 3) {
      hasError = true;
    }

    setNameHasError(hasError);
    return hasError;
  }, [name, setNameHasError]);

  const blurDescription = useCallback(() => {
    let hasError: boolean = false;
    if (
      descriptionEditorState
        .getCurrentContent()
        .getPlainText()
        .trim().length < 20
    ) {
      hasError = true;
    }
    setDescriptionHasError(hasError);
    return hasError;
  }, [descriptionEditorState, setDescriptionHasError]);

  const blurPrice = useCallback(() => {
    let hasError: boolean = false;
    const num = Number(priceValue);
    if (isNaN(num)) {
      hasError = true;
    }
    setPriceHasError(hasError);
    return hasError;
  }, [priceValue, setPriceHasError]);

  const blurMinimumNumber = useCallback(() => {
    let hasError: boolean = false;
    const num = Number(minimumNumberValue);
    if (isNaN(num)) {
      hasError = true;
    }
    setMinimumNumberHasError(hasError);
    return hasError;
  }, [minimumNumberValue, setMinimumNumberHasError]);

  const displayPhotosError = useCallback(() => {
    let hasError: boolean = false;
    if (photos.length === 0) {
      hasError = true;
    }
    setPhotosHaveError(hasError);
    return hasError;
  }, [photos, setPhotosHaveError]);

  const displayVendorError = useCallback(() => {
    let hasError: boolean = false;
    if (!vendorId) {
      hasError = true;
    }
    setVendorHasError(hasError);
    return hasError;
  }, [vendorId, setVendorHasError]);

  //#endregion

  const selectProfilePicture = useCallback(
    (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      event.preventDefault();
      const cloudName = process.env.cloudinaryCloudName;
      (window as any).cloudinary.openUploadWidget(
        {
          cloudName: cloudName,
          uploadPreset: "pick_pictures",
          multiple: true,
          clientAllowedFormats: ["png", "jpg"],
          maxImageWidth: 2048,
          maxImageHeight: 2048,
          thumbnails: ".uploaded",
          theme: "minimal",
          thumbnailTransformation: {
            width: 256,
            height: 256,
            crop: "limit"
          }
        },
        (error, result) => {
          // Magic strings + JS = love
          if (result.event === "success") {
            setPhotos([...photos, result.info.public_id]);
          }
        }
      );
    },
    []
  );

  const goHome = useCallback(() => {
    router.push("/");
  }, [router]);

  const cancel = useCallback(() => {
    setShowPick(false);
  }, [setShowPick]);

  const submitForm = useCallback(
    event => {
      event.preventDefault();

      if (
        blurName() ||
        blurDescription() ||
        blurPrice() ||
        displayPhotosError() ||
        displayVendorError() ||
        changeEndDate(moment(endDate))
      ) {
        return;
      }

      pickService
        .createPick({
          name,
          description: descriptionEditorState
            .getCurrentContent()
            .getPlainText("\u0001"),
          endDate,
          currency: priceCurrency,
          price: parseFloat(priceValue),
          pictures: photos,
          category: props.category,
          vendorId: vendorId,
          minimumInterested: parseInt(minimumNumberValue)
        })
        .then(pickId => {
          return router.replace(
            `/communities/${props.category}/picks/${pickId}`
          );
        })
        .catch(e => {
          alert("There was an error creating the pick.");
        });
    },
    [
      nameHasError,
      descriptionHasError,
      priceHasError,
      priceCurrency,
      vendorHasError,
      vendorId,
      photosHaveError,
      endDateHasError,
      name,
      descriptionEditorState,
      endDate,
      priceValue,
      photos,
      props,
      pickService,
      blurName,
      blurDescription,
      blurPrice,
      displayPhotosError,
      changeEndDate
    ]
  );

  const [hasPermissions, loadingPermissions, errorPermissions] = usePermissions(
    UserRole.Moderator
  );
  if (loadingPermissions) {
    return <p>Loading...</p>;
  }

  if (errorPermissions) {
    return <p>Error loading!</p>;
  }

  if (!hasPermissions) {
    return (
      <div>
        <p>You do not currently have permissions to access this page.</p>
        <button onClick={goHome}>Go home</button>
      </div>
    );
  }

  return (
    <div>
      <ItsaTopicButton onClick={() => setShowPick(true)}>
        New pick
      </ItsaTopicButton>
      <Dialog
        open={showPick}
        onClose={() => setShowPick(false)}
        aria-labelledby="new-pick-dialog-title"
      >
        <DialogTitle id="new-pick-dialog-title">New pick</DialogTitle>
        <DialogContent>
          <MuiPickersUtilsProvider utils={MomentUtils}>
            <form noValidate autoComplete="off">
              <TextField
                id="pickName"
                label="Name"
                value={name}
                required
                error={nameHasError}
                helperText={
                  nameHasError
                    ? "Name must be at least 3 characters long."
                    : null
                }
                onChange={changeName}
                onBlur={blurName}
              ></TextField>
              <MUIRichTextEditor
                label={
                  descriptionHasError
                    ? "Description must be at least 20 characters long!"
                    : "Description"
                }
                error={descriptionHasError}
                onChange={changeEditorState}
                inlineToolbar={true}
              ></MUIRichTextEditor>
              <KeyboardDatePicker
                margin="normal"
                required
                minDate={new Date()}
                id="endDate"
                label="End date"
                helperText={
                  endDateHasError ? "An end date must be provided." : null
                }
                value={endDate}
                error={endDateHasError}
                onChange={changeEndDate}
                format="DD/MM/YYYY"
              ></KeyboardDatePicker>
              <FormGroup row>
                <Select value={priceCurrency} onChange={selectCurrency}>
                  <MenuItem value="USD">$</MenuItem>
                  <MenuItem value="EUR">€</MenuItem>
                  <MenuItem value="RON">RON</MenuItem>
                </Select>
                <TextField
                  id="priceValueEntry"
                  label="Price"
                  required
                  helperText={
                    priceHasError ? "A valid price must be specified." : null
                  }
                  onBlur={blurPrice}
                  error={priceHasError}
                  value={priceValue}
                  onChange={changePrice}
                ></TextField>
              </FormGroup>
              <FormGroup row>
                <TextField
                  id="minimumInterestedEntry"
                  label="Minimum number of people interested"
                  required
                  helperText={
                    minimumNumberHasError
                      ? "A valid number must be specified."
                      : null
                  }
                  onBlur={blurMinimumNumber}
                  error={minimumNumberHasError}
                  value={minimumNumberValue}
                  onChange={changeMinimumNumber}
                ></TextField>
              </FormGroup>

              <InstantSearch
                searchClient={algoliasearch(
                  process.env.algoliaAppId,
                  process.env.algoliaApiKey
                )}
                indexName="dev_users"
              >
                <Autocomplete
                  onSuggestionSelected={vendor => {
                    setVendorId(vendor.id);
                    setVendorHasError(false);
                  }}
                  label="Vendor"
                  placeholder="Choose a vendor"
                  error={vendorHasError}
                  helperText={vendorHasError ? "Please choose a vendor!" : ""}
                ></Autocomplete>
              </InstantSearch>

              <button onClick={selectProfilePicture}>Select photos</button>
              <div>
                {photosHaveError ? (
                  <p>At least one photo must be provided.</p>
                ) : (
                  <div></div>
                )}
              </div>
              <div className="uploaded"></div>
            </form>
          </MuiPickersUtilsProvider>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancel} color="primary">
            Cancel
          </Button>
          <Button onClick={submitForm} color="primary" autoFocus>
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default NewPick;
