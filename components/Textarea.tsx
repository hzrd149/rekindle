import { css } from "../helpers/css";

const styles = css`
  .kindle-label {
    display: block;
    font-weight: bold;
    margin-bottom: 8px;
    color: black;
    font-size: 14px;
  }
  .kindle-textarea {
    width: 100%;
    height: 90px;
    border: 2px solid black;
    padding: 10px;
    font-family: monospace;
    font-size: 12px;
    background-color: white;
    color: black;
    resize: none;
    box-sizing: border-box;
  }
  .kindle-textarea:focus {
    outline: none;
    border-color: #666;
    background-color: #f9f9f9;
  }
  .kindle-help-text {
    font-size: 11px;
    color: #666;
    margin-top: 6px;
    line-height: 1.2;
  }
`;

interface TextareaProps {
  label?: string;
  placeholder?: string;
  helpText?: string;
  rows?: number;
  className?: string;
  [key: string]: any; // For data attributes like data-bind
}

export default function Textarea({
  label,
  placeholder,
  helpText,
  rows,
  className = "",
  ...props
}: TextareaProps) {
  const textareaClass = `kindle-textarea ${className}`.trim();
  const style = rows ? { height: `${rows * 20 + 20}px` } : undefined;

  return (
    <>
      {styles}
      <div>
        {label ? (
          <label class="kindle-label" safe>
            {label}
          </label>
        ) : null}
        <textarea
          class={textareaClass}
          placeholder={placeholder}
          style={style}
          {...props}
        />
        {helpText ? (
          <p class="kindle-help-text" safe>
            {helpText}
          </p>
        ) : null}
      </div>
    </>
  );
}
