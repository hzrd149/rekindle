import { css } from "../helpers/css";

const styles = css`
  .nav-menu {
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow-x: hidden;
    max-width: 800px;
    margin: 0 auto;
  }
  .nav-list {
    list-style: none;
    padding: 0;
    margin: 0;
    flex: 1;
  }
  .nav-item {
    border-bottom: 2px solid #b6b6b6;
  }
  .nav-item:last-child {
    border-bottom: 2px solid #b6b6b6;
  }
  .nav-link {
    display: flex;
    align-items: center;
    padding: 24px 20px;
    color: black;
    text-decoration: none;
    font-size: 18px;
    font-weight: 500;
    border: none;
    background: white;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.2s ease;
  }
  .nav-icon {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    margin-right: 16px;
  }
  .nav-content {
    flex: 1;
  }
  .nav-link:hover {
    background-color: #f5f5f5;
  }
  .nav-link:active {
    background-color: #e8e8e8;
  }
  .nav-description {
    font-size: 14px;
    color: #666;
    font-weight: normal;
    margin-top: 4px;
  }
  .nav-signout {
    padding: 16px 20px;
    background-color: #f9f9f9;
    text-align: center;
  }
  .signout-button {
    background: none;
    border: 1px solid #ccc;
    padding: 8px 16px;
    color: #666;
    font-size: 14px;
    cursor: pointer;
    border-radius: 4px;
  }
  .signout-button:hover {
    background-color: #e8e8e8;
    border-color: #999;
  }
`;

interface NavMenuProps {
  id?: string;
  children: JSX.Element;
  showSignOut?: boolean;
  onSignOut?: () => void;
}

export function NavMenu({
  id,
  children,
  showSignOut = false,
  onSignOut,
}: NavMenuProps) {
  return (
    <>
      {styles}
      <div class="nav-menu" id={id}>
        <ul class="nav-list">{children}</ul>
        {showSignOut && (
          <div class="nav-signout">
            <button class="signout-button" data-on-click={onSignOut?.()}>
              Sign Out
            </button>
          </div>
        )}
      </div>
    </>
  );
}

interface NavItemProps {
  href?: string;
  onClick?: () => void;
  icon: JSX.Element;
  title: string;
  description?: string;
}

export function NavItem({
  href,
  onClick,
  icon,
  title,
  description,
}: NavItemProps) {
  const content = (
    <>
      <div class="nav-icon">{icon}</div>
      <div class="nav-content">
        <span safe>{title}</span>
        {description ? (
          <div class="nav-description" safe>
            {description}
          </div>
        ) : null}
      </div>
    </>
  );

  return (
    <li class="nav-item">
      {href ? (
        <a href={href} class="nav-link">
          {content}
        </a>
      ) : (
        <button class="nav-link" data-on-click={onClick?.()}>
          {content}
        </button>
      )}
    </li>
  );
}
