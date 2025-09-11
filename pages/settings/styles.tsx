import { css } from "../../helpers/css";

export const pageStyles = css`
  .header {
    text-align: center;
    margin-bottom: 30px;
    border-bottom: 2px solid black;
    padding-bottom: 15px;
    padding-top: 15px;
  }
  .title {
    font-size: 20px;
    font-weight: bold;
    margin: 0;
    color: black;
  }
  .sections {
    max-width: 800px;
    margin: 0 auto;
    margin-bottom: 40px;
    padding: 0 20px;
  }
  .section-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
    color: black;
    border-bottom: 1px solid #ccc;
    padding-bottom: 8px;
  }
  .nav-button {
    padding: 10px 16px;
    border: 2px solid black;
    background-color: white;
    color: black;
    font-size: 14px;
    font-weight: bold;
    cursor: pointer;
    text-decoration: none;
    display: inline-block;
    text-align: center;
  }
  .nav-button:hover {
    background-color: #f0f0f0;
  }
`;

export const navMenuStyles = css`
  .nav-menu {
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow-x: hidden;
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
    width: 100%;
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
`;

export const relayStyles = css`
  .relay-list {
    background-color: white;
  }
  .relay-item {
    display: flex;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #ddd;
    justify-content: space-between;
  }
  .relay-item:last-child {
    border-bottom: none;
  }
  .relay-url {
    font-family: monospace;
    font-size: 12px;
    color: black;
    word-break: break-all;
    margin-right: 15px;
    flex: 1;
  }
  .remove-button {
    padding: 6px 12px;
    border: 1px solid #666;
    background-color: #f0f0f0;
    color: black;
    font-size: 12px;
    cursor: pointer;
    min-width: auto;
    white-space: nowrap;
  }
  .remove-button:hover {
    background-color: #e0e0e0;
  }
  .empty-state {
    padding: 20px 0;
    text-align: center;
    color: #666;
    font-style: italic;
  }
`;

export const formStyles = css`
  .form-row {
    display: flex;
    margin-bottom: 15px;
  }
  .input {
    flex: 1;
    padding: 8px 10px;
    border: 2px solid #666;
    font-family: monospace;
    font-size: 12px;
    margin-right: 10px;
  }
  .input:focus {
    outline: none;
    border-color: black;
  }
  .error {
    color: #666;
    font-size: 12px;
    margin-top: 10px;
    padding: 10px;
    background-color: #f0f0f0;
    border-left: 3px solid #999;
  }
  .help {
    font-size: 11px;
    color: #666;
    margin-top: 8px;
    line-height: 1.3;
  }
`;
