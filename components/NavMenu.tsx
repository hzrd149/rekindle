import { css } from "../helpers/css";

const styles = css`
  .kindle-nav-menu {
    display: flex;
    flex-direction: column;
    background-color: white;
    color: black;
    font-family:
      -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.4;
    padding: 0;
    overflow-x: hidden;
  }
  .kindle-nav-list {
    list-style: none;
    padding: 0;
    margin: 0;
    flex: 1;
  }
  .kindle-nav-item {
    border-bottom: 2px solid #e0e0e0;
  }
  .kindle-nav-item:last-child {
    border-bottom: 2px solid #e0e0e0;
  }
  .kindle-nav-link {
    display: flex;
    align-items: center;
    padding: 24px 20px;
    color: black;
    text-decoration: none;
    font-size: 18px;
    font-weight: 500;
    border: none;
    background: white;
    width: 100%;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.2s ease;
  }
  .kindle-nav-icon {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    margin-right: 16px;
  }
  .kindle-nav-content {
    flex: 1;
  }
  .kindle-nav-link:hover {
    background-color: #f5f5f5;
  }
  .kindle-nav-link:active {
    background-color: #e8e8e8;
  }
  .kindle-nav-description {
    font-size: 14px;
    color: #666;
    font-weight: normal;
    margin-top: 4px;
  }
  .kindle-nav-signout {
    border-top: 1px solid #e0e0e0;
    padding: 16px 20px;
    background-color: #f9f9f9;
    text-align: center;
  }
  .kindle-signout-button {
    background: none;
    border: 1px solid #ccc;
    padding: 8px 16px;
    color: #666;
    font-size: 14px;
    cursor: pointer;
    border-radius: 4px;
  }
  .kindle-signout-button:hover {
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
      <div class="kindle-nav-menu" id={id}>
        <ul class="kindle-nav-list">{children}</ul>
        {showSignOut && (
          <div class="kindle-nav-signout">
            <button class="kindle-signout-button" data-on-click={onSignOut?.()}>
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
      <div class="kindle-nav-icon">{icon}</div>
      <div class="kindle-nav-content">
        <span safe>{title}</span>
        {description ? (
          <div class="kindle-nav-description" safe>
            {description}
          </div>
        ) : null}
      </div>
    </>
  );

  return (
    <li class="kindle-nav-item">
      {href ? (
        <a href={href} class="kindle-nav-link">
          {content}
        </a>
      ) : (
        <button class="kindle-nav-link" data-on-click={onClick?.()}>
          {content}
        </button>
      )}
    </li>
  );
}
