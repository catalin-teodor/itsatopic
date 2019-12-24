interface ButtonInterface {
  onClick?: () => any;
}

const Button: React.FunctionComponent<ButtonInterface> = ({
  children,
  onClick
}) => {
  return (
    <button onClick={onClick} className="btn btn-primary">
      {children}
    </button>
  );
};

export default Button;
