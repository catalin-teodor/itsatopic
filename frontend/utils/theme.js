import { createMuiTheme } from "@material-ui/core/styles";
import red from "@material-ui/core/colors/red";

// Create a theme instance.
const theme = createMuiTheme({
  palette: {
    primary: {
      main: "#818181"
    },
    facebook: {
      main: "#aaa"
    }
  },
  shape: {
    borderRadius: 8
  }
});

export default theme;
