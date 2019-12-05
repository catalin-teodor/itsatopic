import {
  Button,
  createMuiTheme,
  ButtonBase,
  makeStyles,
  Typography
} from "@material-ui/core";
import { MouseEvent } from "react";

const useStyles = makeStyles(theme => ({
  root: {
    marginLeft: "auto",
    marginRight: "auto"
  },
  background: {
    backgroundColor: "black",
    height: 50,
    width: 150
  },
  childDiv: {
    color: "white",
    transform: "translateY(-50%)",
    top: "50%",
    position: "relative"
  }
}));

// interface ItsaTopicButtonHeader {
//   onClick?: any;
//   ...props
// }

const ItsaTopicButton: React.FunctionComponent<any> = ({
  onClick,
  children,
  ...props
}) => {
  const classes = useStyles({});
  return (
    <ButtonBase onClick={onClick} className={classes.root} {...props}>
      <div className={classes.background}>
        <div className={classes.childDiv}>
          <Typography>{children}</Typography>
        </div>
      </div>
    </ButtonBase>
  );
};

export default ItsaTopicButton;
