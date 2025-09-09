"use strict";

// Configuration
var ERROR_ENDPOINT = "/error";
var MAX_RETRIES = 3;
var RETRY_DELAY = 1000; // 1 second
var MAX_ERROR_LENGTH = 1000;
var MAX_STACK_LENGTH = 2000;

// Utility functions for IE11 compatibility
function truncateString(str, maxLength) {
  if (!str) return "";
  return str.length > maxLength ? str.substring(0, maxLength) + "..." : str;
}

function getCurrentTimestamp() {
  return new Date().toISOString();
}

function getUserAgent() {
  return navigator.userAgent || "Unknown";
}

function getURL() {
  return window.location.href;
}

// Create XMLHttpRequest for IE11 compatibility
function createXHR() {
  try {
    return new XMLHttpRequest();
  } catch (e) {
    // Fallback for very old IE versions
    try {
      return new ActiveXObject("Microsoft.XMLHTTP");
    } catch (e2) {
      return null;
    }
  }
}

// Send error to server with retry logic
function sendErrorToServer(errorData, retryCount) {
  retryCount = retryCount || 0;

  var xhr = createXHR();
  if (!xhr) {
    console.error("Unable to create XMLHttpRequest");
    return;
  }

  xhr.open("POST", ERROR_ENDPOINT, true);
  xhr.setRequestHeader("Content-Type", "application/json");

  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4) {
      if (xhr.status >= 200 && xhr.status < 300) {
        // Success
        console.log("Error reported successfully");
      } else if (retryCount < MAX_RETRIES) {
        // Retry on failure
        setTimeout(
          function () {
            sendErrorToServer(errorData, retryCount + 1);
          },
          RETRY_DELAY * (retryCount + 1),
        );
      } else {
        console.error("Failed to report error after", MAX_RETRIES, "retries");
      }
    }
  };

  xhr.onerror = function () {
    if (retryCount < MAX_RETRIES) {
      setTimeout(
        function () {
          sendErrorToServer(errorData, retryCount + 1);
        },
        RETRY_DELAY * (retryCount + 1),
      );
    }
  };

  try {
    xhr.send(JSON.stringify(errorData));
  } catch (e) {
    console.error("Failed to send error data:", e);
  }
}

// Format error data
function formatErrorData(message, source, lineno, colno, error, errorType) {
  var errorData = {
    type: errorType || "javascript_error",
    message: truncateString(String(message), MAX_ERROR_LENGTH),
    source: source || "unknown",
    line: lineno || 0,
    column: colno || 0,
    stack:
      error && error.stack
        ? truncateString(String(error.stack), MAX_STACK_LENGTH)
        : null,
    url: getURL(),
    userAgent: getUserAgent(),
    timestamp: getCurrentTimestamp(),
    errorName: error && error.name ? String(error.name) : null,
  };

  return errorData;
}

// Global error handler for uncaught JavaScript errors
window.onerror = function (message, source, lineno, colno, error) {
  var errorData = formatErrorData(
    message,
    source,
    lineno,
    colno,
    error,
    "uncaught_exception",
  );
  sendErrorToServer(errorData);

  // Don't prevent default error handling
  return false;
};

// Promise rejection handler (for browsers that support it)
if (window.addEventListener && typeof Promise !== "undefined") {
  window.addEventListener("unhandledrejection", function (event) {
    var error = event.reason;
    var message =
      error && error.message ? error.message : "Unhandled Promise Rejection";
    var errorData = formatErrorData(
      message,
      "promise",
      0,
      0,
      error,
      "unhandled_rejection",
    );
    sendErrorToServer(errorData);
  });
}

// Resource loading error handler
if (window.addEventListener) {
  window.addEventListener(
    "error",
    function (event) {
      // Check if this is a resource loading error
      if (
        event.target &&
        event.target !== window &&
        (event.target.tagName === "SCRIPT" ||
          event.target.tagName === "LINK" ||
          event.target.tagName === "IMG")
      ) {
        var errorData = {
          type: "resource_error",
          message:
            "Failed to load resource: " +
            (event.target.src || event.target.href || "unknown"),
          source: event.target.src || event.target.href || "unknown",
          line: 0,
          column: 0,
          stack: null,
          url: getURL(),
          userAgent: getUserAgent(),
          timestamp: getCurrentTimestamp(),
          resourceType: event.target.tagName.toLowerCase(),
          errorName: "ResourceError",
        };
        sendErrorToServer(errorData);
      }
    },
    true,
  ); // Use capture phase to catch resource errors
}

// Manual error reporting function
window.reportError = function (error, context) {
  var message = error && error.message ? error.message : String(error);
  var errorData = formatErrorData(
    message,
    context || "manual",
    0,
    0,
    error,
    "manual_report",
  );
  sendErrorToServer(errorData);
};

// Console error wrapper (optional - captures console.error calls)
if (window.console && window.console.error) {
  var originalConsoleError = window.console.error;
  window.console.error = function () {
    // Call original console.error
    originalConsoleError.apply(console, arguments);

    // Report to server
    var args = Array.prototype.slice.call(arguments);
    var message = args
      .map(function (arg) {
        return typeof arg === "object" ? JSON.stringify(arg) : String(arg);
      })
      .join(" ");

    var errorData = formatErrorData(
      message,
      "console.error",
      0,
      0,
      null,
      "console_error",
    );
    sendErrorToServer(errorData);
  };
}
