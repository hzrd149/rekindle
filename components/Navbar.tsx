import { css } from "../helpers/css";
import { BackIcon } from "./icons";

const styles = css`
  body {
    padding-top: 80px;
  }

  .kindle-navbar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background-color: white;
    border-bottom: 1px solid black;
    padding: 5px 15px;
    z-index: 100;
  }
  .kindle-navbar-content {
    max-width: 640px;
    width: 100%;
    margin: 0 auto;
    position: relative;
    height: 40px;
    display: table;
    table-layout: fixed;
  }
  .kindle-navbar-back {
    width: 40px;
    height: 40px;
    background-color: white;
    color: black;
    text-align: center;
    line-height: 40px;
    display: block;
  }
  .kindle-navbar-content > div:first-child {
    position: absolute;
    left: 0;
    top: 0;
    height: 40px;
  }
  .kindle-navbar-title {
    font-size: 18px;
    font-weight: bold;
    text-align: center;
    display: table-cell;
    vertical-align: middle;
    height: 40px;
    padding: 0 50px;
  }
  .kindle-navbar-content > div:last-child {
    position: absolute;
    right: 0;
    top: 0;
    height: 40px;
  }
  .kindle-navbar-actions {
    height: 40px;
    display: table;
  }
  .kindle-navbar-actions > * {
    display: table-cell;
    vertical-align: middle;
  }
`;

interface NavbarProps {
  title: string;
  back?: string;
  actions?: JSX.Element;
}

export default function Navbar({ title, back, actions }: NavbarProps) {
  return (
    <>
      {styles}
      <nav class="kindle-navbar">
        <div class="kindle-navbar-content">
          <div>
            {back ? (
              <a href={back} class="kindle-navbar-back">
                <BackIcon />
              </a>
            ) : null}
          </div>
          <h1 class="kindle-navbar-title" safe>
            {title}
          </h1>
          <div>
            {actions ? (
              <div class="kindle-navbar-actions">{actions}</div>
            ) : null}
          </div>
        </div>
      </nav>
    </>
  );
}
