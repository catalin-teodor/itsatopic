import React, { useState, useCallback } from "react";
import { connectAutoComplete } from "react-instantsearch-dom";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import Paper from "@material-ui/core/Paper";
import MenuItem from "@material-ui/core/MenuItem";
import Autosuggest from "react-autosuggest";
import { TextField, makeStyles, createStyles, Theme } from "@material-ui/core";

interface AutocompleteHeader {
  hits;
  currentRefinement;
  refine;
  onSuggestionSelected: (any) => any;
  error: boolean;
  helperText: string;
  label: string;
  placeholder: string;
  classes?: any;
}

function renderInput(inputProps) {
  const { classes, ref, inputRef = () => {}, ...other } = inputProps;

  return (
    <TextField
      InputProps={{
        inputRef: node => {
          ref(node);
          inputRef(node);
        },
        classes: {
          input: classes.input
        }
      }}
      {...other}
    ></TextField>
  );
}

function renderSuggestion(suggestion, { query, isHighlighted }) {
  const matches = match(suggestion.username, query);
  const parts = parse(suggestion.username, matches);

  return (
    <MenuItem selected={isHighlighted} component="div">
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

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    root: {
      height: 250,
      flexGrow: 1
    },
    container: {
      position: "relative"
    },
    suggestionsContainerOpen: {
      position: "absolute",
      zIndex: 1,
      marginTop: theme.spacing(1),
      left: 0,
      right: 0
    },
    suggestion: {
      display: "block"
    },
    suggestionsList: {
      margin: 0,
      padding: 0,
      listStyleType: "none"
    },
    divider: {
      height: theme.spacing(2)
    }
  })
);

const ReactAutosuggestRemote: React.FunctionComponent<
  AutocompleteHeader
> = props => {
  const [input, setInput] = useState("");
  const classes = useStyles(props);

  const handleSuggestionsFetchRequested = f => {
    props.refine(f.value);
  };

  const handleSuggestionsClearRequested = () => {
    props.refine();
  };

  const handleChange = useCallback(
    input => {
      setInput(input.target.value || "");
    },
    [input, setInput]
  );

  return (
    <div>
      <Autosuggest
        theme={{
          container: classes.container,
          suggestionsContainerOpen: classes.suggestionsContainerOpen,
          suggestionsList: classes.suggestionsList,
          suggestion: classes.suggestion
        }}
        renderInputComponent={renderInput}
        suggestions={props.hits}
        onSuggestionsFetchRequested={handleSuggestionsFetchRequested}
        onSuggestionsClearRequested={handleSuggestionsClearRequested}
        renderSuggestionsContainer={renderSuggestionsContainer}
        getSuggestionValue={getSuggestionValue}
        renderSuggestion={renderSuggestion}
        onSuggestionSelected={(e, { suggestionValue, suggestion }) => {
          setInput(suggestionValue);
          props.onSuggestionSelected(suggestion);
        }}
        focusInputOnSuggestionClick
        inputProps={
          {
            classes,
            label: props.label,
            placeholder: props.placeholder,
            onChange: handleChange,
            value: input,
            error: props.error,
            helperText: props.helperText
          } as any
        }
      />
    </div>
  );
};

export default connectAutoComplete(ReactAutosuggestRemote);
