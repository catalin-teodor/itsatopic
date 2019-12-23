import React, { useCallback, useState } from "react";
import {
  DialogActions,
  DialogContent,
  Dialog,
  DialogTitle
} from "@material-ui/core";
import { useRouter } from "next/router";
import { useTopic } from "../../services/topic-service";
import Select from "react-select";

const NewTopic: React.FunctionComponent = () => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState({
    value: "acoustics",
    label: "Acoustics"
  });

  const [photos, setPhotos] = useState([] as string[]);

  const [nameHasError, setNameHasError] = useState(false);
  const [photosHaveError, setPhotosHaveError] = useState(false);
  const [descriptionHasError, setDescriptionHasError] = useState(false);
  const [showTopicDialog, setShowTopicDialog] = useState(false);

  const topicService = useTopic();
  const router = useRouter();

  const categoryOptions = [
    { value: "acoustics", label: "Acoustics" },
    { value: "caligraphies", label: "Caligraphies" },
    { value: "cooking", label: "Cooking" },
    { value: "crafts", label: "Crafts" },
    { value: "glamour", label: "Glamour" },
    { value: "graphics", label: "Graphics" },
    { value: "littles", label: "Littles" },
    { value: "wheels", label: "Wheels" }
  ];

  //#region Change handlers

  const changeName = useCallback(
    (data: React.ChangeEvent<HTMLInputElement>) => {
      setName(data.target.value);
    },
    [setName]
  );

  const changeDescription = useCallback(
    (data: React.ChangeEvent<HTMLInputElement>) => {
      setDescription(data.target.value);
    },
    [setDescription]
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
    if (description.trim().length < 10) {
      hasError = true;
    }

    setDescriptionHasError(hasError);
    return hasError;
  }, [description, setDescriptionHasError]);

  const displayPhotosError = useCallback(() => {
    let hasError: boolean = false;
    if (photos.length === 0) {
      hasError = true;
    }
    setPhotosHaveError(hasError);
    return hasError;
  }, [photos, setPhotosHaveError]);

  //#endregion

  const selectPicture = useCallback(
    (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      event.preventDefault();
      const cloudName = process.env.cloudinaryCloudName;
      (window as any).cloudinary.openUploadWidget(
        {
          cloudName: cloudName,
          uploadPreset: "topic_pictures",
          multiple: false,
          clientAllowedFormats: ["png", "jpg"],
          croppingAspectRatio: 1,
          sources: ["local", "url", "image_search"],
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
    setShowTopicDialog(false);
  }, [setShowTopicDialog]);

  const submitForm = useCallback(
    event => {
      event.preventDefault();

      if (blurName() || blurDescription() || displayPhotosError()) {
        return;
      }

      topicService
        .createTopic({
          name,
          description,
          category: category.value,
          pictures: photos
        })
        .then(topicId => {
          return router.replace(
            `/communities/${category.value}/topics/${topicId}`
          );
        })
        .catch(e => {
          alert("There was an error creating the topic.");
        });
    },
    [
      nameHasError,
      descriptionHasError,
      photosHaveError,
      description,
      name,
      photos,
      topicService,
      blurName,
      blurDescription,
      displayPhotosError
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
      <button
        className="btn btn-primary new-topic-button"
        onClick={() => setShowTopicDialog(true)}
      >
        Create topic
      </button>
      <Dialog
        open={showTopicDialog}
        onClose={() => setShowTopicDialog(false)}
        aria-labelledby="new-topic-dialog-title"
      >
        <DialogTitle id="new-topic-dialog-title">New topic</DialogTitle>
        <DialogContent>
          <form noValidate autoComplete="off" className="new-topic-form">
            <div
              className={addErrorIfNecesarry(
                nameHasError,
                "input-group",
                "has-error"
              )}
            >
              <label htmlFor="topicName">Name</label>
              <input
                className={addErrorIfNecesarry(
                  nameHasError,
                  "form-control",
                  "form-control-danger"
                )}
                id="topicName"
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

            <div
              className={addErrorIfNecesarry(
                descriptionHasError,
                "input-group",
                "has-error"
              )}
            >
              <label htmlFor="topicDescription">Description</label>
              <input
                className={addErrorIfNecesarry(
                  descriptionHasError,
                  "form-control",
                  "form-control-danger"
                )}
                id="topicDescription"
                value={description}
                required
                onChange={changeDescription}
                onBlur={blurDescription}
              />
              {descriptionHasError ? (
                <div className="form-control-feedback">
                  Please make sure you have entered a valid description.
                </div>
              ) : (
                <></>
              )}
            </div>

            <div className="form-group new-topic-category-selector">
              <label>Category</label>
              <Select
                options={categoryOptions}
                value={category}
                onChange={value => setCategory(value)}
                placeholder="Category"
              />
            </div>

            <button
              className="btn btn-primary new-topic-select-photos"
              onClick={selectPicture}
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

export default NewTopic;
