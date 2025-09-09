import { css } from "../helpers/css";

const styles = css`
  html,
  body {
    padding: 0;
    margin: 0;
    overflow-x: hidden;
    background-color: white;
    color: black;
    font-family:
      -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
`;

interface DocumentProps {
  title: string;
  children: JSX.Element;
}

export default function Document({ title, children }: DocumentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title safe>{title}</title>
        {styles}
      </head>
      <body>{children}</body>

      <script src="/errors.js"></script>
      <script src="/polyfill.js"></script>
      <script defer async type="module" src="/datastar.js" />
    </html>
  );
}
