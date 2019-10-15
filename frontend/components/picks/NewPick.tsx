import React, { useCallback, useState } from "react";
import TextField from "@material-ui/core/TextField";
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker
} from "@material-ui/pickers";
import MomentUtils from "@date-io/moment";
import { Moment } from "moment";
import {
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox
} from "@material-ui/core";
import { EditorState } from "draft-js";
import MUIRichTextEditor from "mui-rte";
import { usePick } from "../../services/pick-service";
import { Currency } from "../../models/pick";

const NewPick = (props: { category: string }) => {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [priceCurrency, setPriceCurrency] = useState(Currency.USD);
  const [priceValue, setPriceValue] = useState("0");
  const [name, setName] = useState("");
  const [photos, setPhotos] = useState([] as string[]);
  const [commentsEnabled, enableComments] = useState(true);
  const [descriptionEditorState, setDescriptionEditorState] = useState(
    EditorState.createEmpty()
  );

  const pickService = usePick();

  const changeName = useCallback(
    (data: React.ChangeEvent<HTMLInputElement>) => {
      setName(data.target.value);
    },
    [setName]
  );

  const changeStartDate = useCallback(
    (date: Moment) => {
      setStartDate(date.toDate());
    },
    [setStartDate]
  );

  const changeEndDate = useCallback(
    (date: Moment) => {
      setEndDate(date.toDate());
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

  const setCommentsEnabled = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      enableComments(event.target.checked);
    },
    [setPriceValue]
  );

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

  const submitForm = useCallback(event => {
    event.preventDefault();
    pickService
      .createPick({
        name,
        description: descriptionEditorState
          .getCurrentContent()
          .getPlainText("\u0001"),
        startDate,
        endDate,
        currency: priceCurrency,
        price: parseFloat(priceValue),
        enableComments: commentsEnabled,
        pictures: photos,
        category: props.category
      })
      .then(pickId => {});
  }, []);

  return (
    <MuiPickersUtilsProvider utils={MomentUtils}>
      <div>
        <h1>New pick</h1>
        <form noValidate autoComplete="off" onSubmit={submitForm}>
          <TextField
            id="pickName"
            label="Name"
            value={name}
            onChange={changeName}
          ></TextField>
          <MUIRichTextEditor
            label="Description"
            onChange={setDescriptionEditorState}
            inlineToolbar={true}
          ></MUIRichTextEditor>
          <KeyboardDatePicker
            margin="normal"
            id="startDate"
            label="Start date"
            value={startDate}
            onChange={changeStartDate}
            format="DD/MM/YYYY"
          ></KeyboardDatePicker>
          <KeyboardDatePicker
            margin="normal"
            id="endDate"
            label="End date"
            value={endDate}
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
              value={priceValue}
              onChange={changePrice}
            ></TextField>
          </FormGroup>
          <FormGroup row>
            <FormControlLabel
              label="Enable comments"
              control={
                <Checkbox
                  checked={commentsEnabled}
                  onChange={setCommentsEnabled}
                ></Checkbox>
              }
            ></FormControlLabel>
          </FormGroup>

          <button onClick={selectProfilePicture}>Select photos</button>
          <div className="uploaded"></div>
          <button>Create</button>
        </form>
      </div>
    </MuiPickersUtilsProvider>
  );
};

export default NewPick;
