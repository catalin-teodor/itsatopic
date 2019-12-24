import { createMuiTheme } from "@material-ui/core/styles";
import red from "@material-ui/core/colors/red";

// Create a theme instance.
const theme = createMuiTheme({
  palette: {
    primary: {
      main: "#f2652a"
    },
    secondary: {
      main: "#818181"
    }
  },
  shape: {
    borderRadius: 8
  },
  typography: {
    fontFamily: "Raleway",
    h1: {
      fontSize: 40
    }
  }
});

export default theme;
