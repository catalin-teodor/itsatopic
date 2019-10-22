import React, { useState, useCallback } from "react";
import { connectAutoComplete } from "react-instantsearch-dom";
import ChipInput from "material-ui-chip-input";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import Paper from "@material-ui/core/Paper";
import MenuItem from "@material-ui/core/MenuItem";
import Autosuggest from "react-autosuggest";

interface AutocompleteHeader {
  hits;
  currentRefinement;
  refine;
  onSuggestionSelected;
}

function renderInput(inputProps) {
  const { value, onChange, chips, ref, ...other } = inputProps;

  return (
    <ChipInput
      clearInputValueOnChange
      onUpdateInput={onChange}
      value={chips}
      inputRef={ref}
      {...other}
    />
  );
}

function renderSuggestion(suggestion, { query, isHighlighted }) {
  const matches = match(suggestion.username, query);
  const parts = parse(suggestion.username, matches);

  return (
    <MenuItem
      selected={isHighlighted}
      component="div"
      onMouseDown={e => e.preventDefault()} // prevent the click causing the input to be blurred
    >
      <div>
        {parts.map((part, index) => {
          return part.highlight ? (
            <span key={String(index)} style={{ color: "red" }}>
              {part.text}
            </span>
          ) : (
            <span key={String(index)}>{part.text}</span>
          );
        })}
      </div>
    </MenuItem>
  );
}

function renderSuggestionsContainer(options) {
  const { containerProps, children } = options;

  return (
    <Paper {...containerProps} square>
      {children}
    </Paper>
  );
}

function getSuggestionValue(suggestion) {
  return suggestion.username;
}

const ReactAutosuggestRemote: React.FunctionComponent<
  AutocompleteHeader
> = props => {
  const [input, setInput] = useState("");
  const [value, setValue] = useState([]);

  const handleSuggestionsFetchRequested = ({ value }) => {
    props.refine(value);
  };

  const handleSuggestionsClearRequested = () => {
    props.refine(value);
  };

  const handletextFieldInputChange = (event, { newValue }) => {
    setInput(newValue);
  };

  const handleAddChip = chip => {
    setValue([...value, chip]);
  };

  const handleDeleteChip = (chip, index) => {
    const temp = value;
    temp.splice(index, 1);
    setValue(temp);
  };

  const containerStyle: React.CSSProperties = {
    flexGrow: 1,
    position: "relative"
  };

  const suggestionContainerOpenStyle: React.CSSProperties = {
    position: "absolute",
    // marginTop: theme.spacing.unit,
    // marginBottom: theme.spacing.unit * 3,
    left: 0,
    right: 0,
    zIndex: 1
  };

  const suggestion: React.CSSProperties = {
    display: "block"
  };
  const suggestionsList: React.CSSProperties = {
    margin: 0,
    padding: 0,
    listStyleType: "none"
  };
  const textField: React.CSSProperties = {
    width: "100%"
  };

  const filterSuggestions = useCallback(
    hits => {
      return hits.filter(hit => !value.includes(hit.username));
    },
    [props.hits]
  );

  return (
    <div>
      <Autosuggest
        theme={{
          container: containerStyle,
          suggestionsContainerOpen: suggestionContainerOpenStyle,
          suggestionsList: suggestionsList,
          suggestion: suggestion
        }}
        renderInputComponent={renderInput}
        suggestions={filterSuggestions(props.hits)}
        onSuggestionsFetchRequested={handleSuggestionsFetchRequested}
        onSuggestionsClearRequested={handleSuggestionsClearRequested}
        renderSuggestionsContainer={renderSuggestionsContainer}
        getSuggestionValue={getSuggestionValue}
        renderSuggestion={renderSuggestion}
        onSuggestionSelected={(e, { suggestionValue, suggestion }) => {
          // TODO: Send suggestion object forward
          console.log(suggestion);
          handleAddChip(suggestionValue);
          e.preventDefault();
        }}
        focusInputOnSuggestionClick
        inputProps={
          {
            // classes: props.classes,
            chips: value,
            onChange: handletextFieldInputChange,
            value: input,
            onAdd: chip => handleAddChip(chip),
            onDelete: (chip, index) => handleDeleteChip(chip, index)
          } as any
        }
      />
    </div>
  );
};

export default connectAutoComplete(ReactAutosuggestRemote);
