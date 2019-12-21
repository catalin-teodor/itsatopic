import React, { useCallback, useState } from "react";
import {
  DialogActions,
  DialogContent,
  Dialog,
  DialogTitle
} from "@material-ui/core";
import { EditorState, ContentState } from "draft-js";
import MUIRichTextEditor from "mui-rte";
import { usePick } from "../../services/pick-service";
import { Currency } from "../../models/pick";
import { useRouter } from "next/router";
import DayPickerInput from "react-day-picker/DayPickerInput";
require("react-day-picker/lib/style.css");

interface NewPickHeader {
  category: string;
  existingTitle?: string;
  existingDescription?: string;
  topicId: string;
}

const NewPick: React.FunctionComponent<NewPickHeader> = props => {
  const [endDate, setEndDate] = useState(new Date());
  const [priceCurrency, setPriceCurrency] = useState(Currency.USD);
  const [priceValue, setPriceValue] = useState("0");
  const [minimumNumberValue, setMinimumNumberValue] = useState("0");
  const [name, setName] = useState(props.existingTitle || "");
  const [bufferValue, setBufferValue] = useState("0");
  const [photos, setPhotos] = useState([] as string[]);
  const [showPick, setShowPick] = useState(false);
  const [descriptionEditorState, setDescriptionEditorState] = useState(
    props.existingDescription
      ? EditorState.createWithContent(
          ContentState.createFromText(props.existingDescription)
        )
      : EditorState.createEmpty()
  );

  const [nameHasError, setNameHasError] = useState(false);
  const [descriptionHasError, setDescriptionHasError] = useState(false);
  const [priceHasError, setPriceHasError] = useState(false);
  const [endDateHasError, setEndDateHasError] = useState(false);
  const [bufferHasError, setBufferHasError] = useState(false);
  const [photosHaveError, setPhotosHaveError] = useState(false);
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
    (date: Date) => {
      let hasError: boolean = false;
      if (date) {
        setEndDate(date);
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

  const changeBuffer = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setBufferValue(event.target.value);
    },
    [setBufferValue]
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

  const blurBuffer = useCallback(() => {
    let hasError: boolean = false;
    const num = Number(bufferValue);
    if (isNaN(num)) {
      hasError = true;
    }
    setBufferHasError(hasError);
    return hasError;
  }, [bufferValue, setBufferHasError]);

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

  //#endregion

  const selectProfilePicture = useCallback(
    (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      event.preventDefault();
      const cloudName = process.env.cloudinaryCloudName;
      (window as any).cloudinary.openUploadWidget(
        {
          cloudName: cloudName,
          uploadPreset: "pick_pictures",
          multiple: false,
          clientAllowedFormats: ["png", "jpg"],
          croppingAspectRatio: 1,
          sources: ["local", "url", "image_search", "facebook"],
          googleApiKey: process.env.googleImageSearchApiKey,
          showSkipCropButton: false,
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
        changeEndDate(endDate)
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
          relatedTopicId: props.topicId,
          category: props.category,
          buffer: parseInt(bufferValue),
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

  const addErrorIfNecesarry = (
    hasError: boolean,
    existingClassName: string,
    errorClass: string
  ) => {
    if (hasError) {
      return (existingClassName += " " + errorClass);
    }
    return existingClassName;
  };

  return (
    <div>
      <button className="btn btn-primary" onClick={() => setShowPick(true)}>
        Create pick
      </button>
      <Dialog
        open={showPick}
        onClose={() => setShowPick(false)}
        aria-labelledby="new-pick-dialog-title"
      >
        <DialogTitle id="new-pick-dialog-title">New pick</DialogTitle>
        <DialogContent>
          <form noValidate autoComplete="off" className="new-pick-form">
            <div
              className={addErrorIfNecesarry(
                nameHasError,
                "input-group",
                "has-error"
              )}
            >
              <label htmlFor="pickName">Name</label>
              <input
                className={addErrorIfNecesarry(
                  nameHasError,
                  "form-control",
                  "form-control-danger"
                )}
                id="pickName"
                value={name}
                required
                onChange={changeName}
                onBlur={blurName}
              />
              {nameHasError ? (
                <div className="form-control-feedback">
                  Please make sure you have entered a valid name.
                </div>
              ) : (
                <></>
              )}
            </div>

            <div className="input-group">
              <MUIRichTextEditor
                label={
                  descriptionHasError
                    ? "Description must be at least 20 characters long!"
                    : "Description"
                }
                error={descriptionHasError}
                onChange={changeEditorState}
              ></MUIRichTextEditor>
            </div>

            <label htmlFor="pickEndDate" className="end-date-label">
              End date
            </label>
            <DayPickerInput
              inputProps={{ class: "form-control" }}
              classNames={{
                container: "input-group end-date-container",
                overlay: "",
                overlayWrapper: "DayPickerInput-OverlayWrapper"
              }}
              dayPickerProps={{
                disabledDays: {
                  before: new Date()
                }
              }}
              onDayChange={(day, mod, input) => changeEndDate(day)}
              value={endDate}
            />

            <div
              className={addErrorIfNecesarry(
                priceHasError,
                "input-group",
                "has-error"
              )}
            >
              <label htmlFor="pickPrice">Price </label>

              <div className="row">
                <div className="col-md-5">
                  <input
                    className="form-control"
                    value={priceCurrency}
                    onChange={selectCurrency}
                    id="pickCurrency"
                  />
                </div>

                <div className="col-md-7">
                  <input
                    onBlur={blurPrice}
                    className={addErrorIfNecesarry(
                      priceHasError,
                      "form-control",
                      "form-control-danger"
                    )}
                    type="number"
                    value={priceValue}
                    onChange={changePrice}
                    id="pickPrice"
                  />
                </div>
              </div>
              {priceHasError ? (
                <div className="form-control-feedback">
                  Please make sure you have entered a valid price.
                </div>
              ) : (
                <></>
              )}
            </div>

            <div
              className={addErrorIfNecesarry(
                minimumNumberHasError,
                "input-group",
                "has-error"
              )}
            >
              <label htmlFor="pickMinimumInterested">
                Minimum number of people interested
              </label>
              <input
                className={addErrorIfNecesarry(
                  minimumNumberHasError,
                  "form-control",
                  "form-control-danger"
                )}
                id="pickMinimumInterested"
                value={minimumNumberValue}
                required
                type="number"
                onChange={changeMinimumNumber}
                onBlur={blurMinimumNumber}
              />
              {minimumNumberHasError ? (
                <div className="form-control-feedback">
                  Please make sure you have entered a valid number.
                </div>
              ) : (
                <></>
              )}
            </div>

            <div
              className={addErrorIfNecesarry(
                bufferHasError,
                "input-group",
                "has-error"
              )}
            >
              <label htmlFor="pickBuffer">Buffer</label>
              <input
                className={addErrorIfNecesarry(
                  bufferHasError,
                  "form-control",
                  "form-control-danger"
                )}
                id="pickBuffer"
                onBlur={blurBuffer}
                type="number"
                value={bufferValue}
                required
                onChange={changeBuffer}
              />
              {bufferHasError ? (
                <div className="form-control-feedback">
                  Please make sure you have entered a valid number.
                </div>
              ) : (
                <></>
              )}
            </div>

            <button
              className="btn btn-primary new-pick-select-photos"
              onClick={selectProfilePicture}
            >
              Select photos
            </button>
            <div>
              {photosHaveError ? (
                <p>At least one photo must be provided.</p>
              ) : (
                <div></div>
              )}
            </div>
            <div className="uploaded"></div>
          </form>
        </DialogContent>
        <DialogActions>
          <button className="btn btn-default" onClick={cancel}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={submitForm}>
            Create
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default NewPick;
