import { css } from "../helpers/css";

const styles = css`
  .kindle-button {
    padding: 12px 20px;
    border: 2px solid black;
    background-color: white;
    color: black;
    font-size: 14px;
    font-weight: bold;
    cursor: pointer;
    min-width: 100px;
    text-align: center;
    text-decoration: none;
    display: inline-block;
  }
  .kindle-button:hover {
    background-color: #f0f0f0;
  }
  .kindle-button:disabled {
    background-color: #e0e0e0;
    color: #888;
    border-color: #ccc;
    cursor: not-allowed;
  }
  .kindle-button-primary {
    background-color: black;
    color: white;
  }
  .kindle-button-primary:hover {
    background-color: #333;
  }
  .kindle-button-primary:disabled {
    background-color: #666;
    color: #ccc;
  }
  .kindle-loading {
    display: none;
  }
  .kindle-loading.show {
    display: inline;
  }
  .kindle-loading[data-show="false"],
  .kindle-loading:not([data-show="true"]) {
    display: none !important;
  }
  .kindle-loading[data-show="true"] {
    display: inline !important;
  }
`;

interface ButtonProps {
  children: JSX.Element | string;
  variant?: "default" | "primary";
  disabled?: boolean;
  loading?: boolean | string;
  onClick?: string;
  href?: string;
  type?: "button" | "submit";
  className?: string;
  [key: string]: any; // For data attributes
}

export default function Button({
  children,
  variant = "default",
  disabled = false,
  loading = false,
  onClick,
  href,
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  const baseClass = "kindle-button";
  const variantClass = variant === "primary" ? "kindle-button-primary" : "";
  const classes = `${baseClass} ${variantClass} ${className}`.trim();

  const loadingElement: JSX.Element = loading ? (
    typeof loading === "string" ? (
      <span class="kindle-loading" data-show={loading}>
        ⟳{" "}
      </span>
    ) : (
      <span class="kindle-loading show">⟳ </span>
    )
  ) : (
    <></>
  );

  const content = (
    <>
      {loadingElement}
      {children}
    </>
  );

  if (href) {
    return (
      <>
        {styles}
        <a href={href} class={classes} {...props}>
          {content}
        </a>
      </>
    );
  }

  return (
    <>
      {styles}
      <button
        type={type}
        class={classes}
        disabled={disabled}
        data-on-click={onClick}
        {...props}
      >
        {content}
      </button>
    </>
  );
}
