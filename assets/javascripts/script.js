document.addEventListener("DOMContentLoaded", function () {
  // Get DOM elements
  const inputText = document.getElementById("input-text");
  const outputText = document.getElementById("output-text");
  const themeToggle = document.getElementById("theme-toggle");
  const encodeBtn = document.getElementById("encode-btn");
  const decodeBtn = document.getElementById("decode-btn");
  const clearBtn = document.getElementById("clear-btn");
  const copyBtn = document.getElementById("copy-btn");

  // Event listeners
  themeToggle.addEventListener("click", toggleTheme);
  encodeBtn.addEventListener("click", encodeText);
  decodeBtn.addEventListener("click", decodeText);
  clearBtn.addEventListener("click", clearText);
  copyBtn.addEventListener("click", copyToClipboard);

  // Auto-process on input change with debounce
  let debounceTimer;
  inputText.addEventListener("input", function () {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (inputText.value.trim()) {
        smartProcess(); // Silent processing
      } else {
        outputText.value = "";
      }
    }, 300);
  });

  // Smart process function - automatically detects if input needs encoding or decoding
  function smartProcess() {
    const input = inputText.value.trim();

    if (!input) {
      return;
    }

    // Check if input appears to be URL encoded
    if (isUrlEncoded(input)) {
      try {
        const decoded = decodeURIComponent(input);
        outputText.value = decoded;
      } catch (error) {
        // If decoding fails, treat as plain text and encode it
        encodeText();
      }
    } else {
      // Input appears to be plain text, encode it
      encodeText();
    }
  }

  // Function to detect if text is URL encoded
  function isUrlEncoded(text) {
    // Check for common URL encoding patterns
    // 1. Contains % followed by two hex digits
    const hasPercentEncoding = /%[0-9A-Fa-f]{2}/.test(text);

    // 2. Contains + for spaces (common in query strings)
    const hasPlusForSpace = /\+/.test(text) && !/^\+/.test(text);

    // 3. Contains characters that are typically encoded
    const hasEncodedChars = /[<>{}[\]\\|^`]/.test(text);

    // 4. Check if it's a valid encoded string by trying to decode it
    try {
      const decoded = decodeURIComponent(text);
      // If decoded is different from original, it was likely encoded
      if (decoded !== text) {
        return true;
      }
    } catch (error) {
      // If decode fails, it might be malformed encoding
      return hasPercentEncoding || hasPlusForSpace;
    }

    return hasPercentEncoding || hasPlusForSpace || hasEncodedChars;
  }

  // URL encode function
  function encodeText() {
    const input = inputText.value.trim();

    if (!input) {
      return;
    }

    try {
      // Use encodeURIComponent for full URL encoding
      const encoded = encodeURIComponent(input);
      outputText.value = encoded;
    } catch (error) {
      // Silent error handling
    }
  }

  // URL decode function
  function decodeText() {
    const input = inputText.value.trim();

    if (!input) {
      return;
    }

    try {
      // Use decodeURIComponent for full URL decoding
      const decoded = decodeURIComponent(input);
      outputText.value = decoded;
    } catch (error) {
      // Silent error handling
    }
  }

  // Clear all text fields
  function clearText() {
    inputText.value = "";
    outputText.value = "";
    inputText.focus();
  }

  // Copy to clipboard function
  async function copyToClipboard() {
    const text = outputText.value;

    if (!text) {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);

      // Brief animation on copy button
      copyBtn.classList.add("copied");
      setTimeout(() => {
        copyBtn.classList.remove("copied");
      }, 1000);
    } catch (error) {
      // Fallback for older browsers
      try {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      } catch (fallbackError) {
        // Silent error handling
      }
    }
  }

  // Keyboard shortcuts
  document.addEventListener("keydown", function (e) {
    // Ctrl/Cmd + Enter to encode
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      encodeText();
    }

    // Ctrl/Cmd + Shift + Enter to decode
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "Enter") {
      e.preventDefault();
      decodeText();
    }

    // Ctrl/Cmd + Shift + C to copy result
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "C") {
      e.preventDefault();
      copyToClipboard();
    }

    // Escape to clear
    if (e.key === "Escape") {
      clearText();
    }
  });

  // Add copied animation class to CSS
  const style = document.createElement("style");
  style.textContent = `
        .copied {
            background-color: #28a745 !important;
            color: white !important;
        }
    `;
  document.head.appendChild(style);

  // Focus on input field when page loads
  inputText.focus();

  // Theme toggle function
  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "light" ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);

    // Update theme toggle icon
    updateThemeIcon(newTheme);
  }

  // Update theme toggle icon based on current theme
  function updateThemeIcon(theme) {
    const svg = themeToggle.querySelector("svg");
    if (theme === "light") {
      // Moon icon for light theme
      svg.innerHTML = `
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            `;
    } else {
      // Sun icon for dark theme
      svg.innerHTML = `
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            `;
    }
  }

  // Initialize theme from localStorage or default to dark
  function initializeTheme() {
    const savedTheme = localStorage.getItem("theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeIcon(savedTheme);
  }

  // Initialize theme on page load
  initializeTheme();
});
