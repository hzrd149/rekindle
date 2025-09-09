import { css } from "../helpers/css";

const styles = css`
  .kindle-navbar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: white;
    border-top: 3px solid black;
    padding: 15px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 15px;
    z-index: 100;
  }
  .kindle-navbar-content {
    max-width: 480px;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
`;

interface BottomNavProps {
  children: JSX.Element;
}

export default function BottomNav({ children }: BottomNavProps) {
  return (
    <>
      {styles}
      <nav class="kindle-navbar">
        <div class="kindle-navbar-content">{children}</div>
      </nav>
    </>
  );
}
