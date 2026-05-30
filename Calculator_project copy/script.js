/**
 * Calculator Application
 * Modular vanilla JavaScript calculator with keyboard support.
 */

(function () {
  "use strict";

  // ============================================
  // DOM References
  // ============================================

  const displayEl = document.getElementById("display");
  const expressionEl = document.getElementById("expression");
  const displayContainer = document.querySelector(".display");
  const keypad = document.querySelector(".keypad");

  // ============================================
  // Constants
  // ============================================

  const MAX_DISPLAY_LENGTH = 16;
  const ERROR_DIVIDE_BY_ZERO = "Cannot divide by zero";
  const ERROR_INVALID = "Invalid expression";
  const ERROR_OVERFLOW = "Number too large";

  /** Maps UI operator symbols to internal representation */
  const OPERATOR_MAP = {
    "+": "+",
    "−": "-",
    "-": "-",
    "×": "*",
    "*": "*",
    "÷": "/",
    "/": "/",
  };

  /** Reverse map for displaying operators in expression */
  const DISPLAY_OPERATOR = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
  };

  // ============================================
  // Calculator State
  // ============================================

  const state = {
    currentValue: "0",
    previousValue: "",
    operator: null,
    waitingForOperand: false,
    hasError: false,
    lastResult: null,
  };

  // ============================================
  // Utility Functions
  // ============================================

  /**
   * Formats a number for display (handles long decimals).
   * @param {number|string} value
   * @returns {string}
   */
  function formatDisplayValue(value) {
    if (typeof value === "string") return value;

    if (!Number.isFinite(value)) return ERROR_OVERFLOW;

    const str = String(value);

    if (str.length <= MAX_DISPLAY_LENGTH) {
      // Trim unnecessary trailing zeros for decimals
      if (str.includes(".")) {
        return parseFloat(value.toPrecision(12)).toString();
      }
      return str;
    }

    return Number(value).toExponential(6);
  }

  /**
   * Parses the current display value as a number.
   * @returns {number}
   */
  function parseCurrentValue() {
    return parseFloat(state.currentValue);
  }

  /**
   * Checks if the display text exceeds max length.
   * @param {string} value
   * @returns {boolean}
   */
  function isWithinLimit(value) {
    return value.replace(/[^0-9]/g, "").length <= MAX_DISPLAY_LENGTH;
  }

  /**
   * Builds the expression string shown above the main display.
   * @returns {string}
   */
  function buildExpressionText() {
    if (state.hasError) return "";

    const parts = [];

    if (state.previousValue !== "") {
      parts.push(state.previousValue);
    }

    if (state.operator) {
      parts.push(DISPLAY_OPERATOR[state.operator]);
    }

    if (state.waitingForOperand && state.operator) {
      return parts.join(" ");
    }

    if (state.currentValue !== "0" || parts.length > 0) {
      if (!state.waitingForOperand) {
        parts.push(state.currentValue);
      }
    }

    return parts.join(" ");
  }

  // ============================================
  // Display Updates
  // ============================================

  /**
   * Refreshes the calculator display elements.
   */
  function updateDisplay() {
    displayEl.textContent = state.currentValue;
    expressionEl.textContent = buildExpressionText();

    displayEl.classList.toggle("display__current--error", state.hasError);
    displayEl.classList.toggle(
      "display__current--small",
      state.currentValue.length > 10 && !state.hasError
    );
    displayContainer.classList.toggle("display--error", state.hasError);
  }

  /**
   * Triggers the result highlight animation.
   */
  function animateResult() {
    displayContainer.classList.remove("display--result");
    // Force reflow to restart animation
    void displayContainer.offsetWidth;
    displayContainer.classList.add("display--result");
  }

  /**
   * Sets an error state with a user-friendly message.
   * @param {string} message
   */
  function setError(message) {
    state.hasError = true;
    state.currentValue = message;
    state.previousValue = "";
    state.operator = null;
    state.waitingForOperand = true;
    updateDisplay();
    clearActiveOperator();
  }

  /**
   * Resets calculator to initial state.
   */
  function clearAll() {
    state.currentValue = "0";
    state.previousValue = "";
    state.operator = null;
    state.waitingForOperand = false;
    state.hasError = false;
    state.lastResult = null;
    updateDisplay();
    clearActiveOperator();
    displayContainer.classList.remove("display--result", "display--error");
  }

  // ============================================
  // Calculation Logic
  // ============================================

  /**
   * Performs arithmetic between two operands.
   * @param {number} a - First operand
   * @param {number} b - Second operand
   * @param {string} op - Operator (+, -, *, /)
   * @returns {number|null} Result or null if invalid
   */
  function calculate(a, b, op) {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        if (b === 0) return null;
        return a / b;
      default:
        return b;
    }
  }

  /**
   * Applies the pending operator using stored values.
   */
  function performCalculation() {
    if (state.operator === null || state.previousValue === "") return;

    const prev = parseFloat(state.previousValue);
    const current = parseCurrentValue();

    if (Number.isNaN(prev) || Number.isNaN(current)) {
      setError(ERROR_INVALID);
      return;
    }

    const result = calculate(prev, current, state.operator);

    if (result === null) {
      setError(ERROR_DIVIDE_BY_ZERO);
      return;
    }

    if (!Number.isFinite(result)) {
      setError(ERROR_OVERFLOW);
      return;
    }

    const formatted = formatDisplayValue(result);
    state.currentValue = formatted;
    state.previousValue = "";
    state.operator = null;
    state.waitingForOperand = true;
    state.lastResult = formatted;
    state.hasError = false;

    updateDisplay();
    animateResult();
    clearActiveOperator();
  }

  // ============================================
  // Input Handlers
  // ============================================

  /**
   * Handles number button presses.
   * @param {string} digit
   */
  function inputNumber(digit) {
    if (state.hasError) clearAll();

    if (state.waitingForOperand) {
      state.currentValue = digit;
      state.waitingForOperand = false;
    } else if (state.currentValue === "0") {
      state.currentValue = digit;
    } else if (isWithinLimit(state.currentValue + digit)) {
      state.currentValue += digit;
    }

    updateDisplay();
  }

  /**
   * Handles decimal point input.
   */
  function inputDecimal() {
    if (state.hasError) clearAll();

    if (state.waitingForOperand) {
      state.currentValue = "0.";
      state.waitingForOperand = false;
      updateDisplay();
      return;
    }

    if (!state.currentValue.includes(".")) {
      state.currentValue += ".";
      updateDisplay();
    }
  }

  /**
   * Handles operator button presses.
   * @param {string} op - Display operator (+, −, ×, ÷)
   */
  function inputOperator(op) {
    if (state.hasError) return;

    const normalizedOp = OPERATOR_MAP[op];
    if (!normalizedOp) return;

    const current = parseCurrentValue();

    if (state.operator !== null && !state.waitingForOperand) {
      performCalculation();
      if (state.hasError) return;
    }

    state.previousValue = state.currentValue;
    state.operator = normalizedOp;
    state.waitingForOperand = true;

    updateDisplay();
    setActiveOperator(op);
  }

  /**
   * Handles equals button.
   */
  function inputEquals() {
    if (state.hasError) return;

    if (state.operator === null) {
      if (state.lastResult !== null) {
        animateResult();
      }
      return;
    }

    performCalculation();
  }

  /**
   * Removes the last character from the current input.
   */
  function inputBackspace() {
    if (state.hasError) {
      clearAll();
      return;
    }

    if (state.waitingForOperand) return;

    if (state.currentValue.length <= 1) {
      state.currentValue = "0";
    } else {
      state.currentValue = state.currentValue.slice(0, -1);
    }

    updateDisplay();
  }

  // ============================================
  // Operator Button Highlighting
  // ============================================

  /**
   * Highlights the active operator button.
   * @param {string} op
   */
  function setActiveOperator(op) {
    clearActiveOperator();
    const btn = keypad.querySelector(`[data-action="operator"][data-value="${op}"]`);
    if (btn) btn.classList.add("btn--active");
  }

  /**
   * Removes highlight from all operator buttons.
   */
  function clearActiveOperator() {
    keypad.querySelectorAll(".btn--operator").forEach((btn) => {
      btn.classList.remove("btn--active");
    });
  }

  // ============================================
  // Button Press Animation
  // ============================================

  /**
   * Adds a brief press animation to a button element.
   * @param {HTMLElement} btn
   */
  function animateButtonPress(btn) {
    btn.classList.add("btn--pressed");
    setTimeout(() => btn.classList.remove("btn--pressed"), 150);
  }

  // ============================================
  // Event Routing
  // ============================================

  /**
   * Routes an action to the appropriate handler.
   * @param {string} action
   * @param {string} [value]
   */
  function handleAction(action, value) {
    switch (action) {
      case "number":
        inputNumber(value);
        break;
      case "decimal":
        inputDecimal();
        break;
      case "operator":
        inputOperator(value);
        break;
      case "equals":
        inputEquals();
        break;
      case "clear":
        clearAll();
        break;
      case "backspace":
        inputBackspace();
        break;
      default:
        break;
    }
  }

  // ============================================
  // Event Listeners
  // ============================================

  // Click / touch on keypad buttons
  keypad.addEventListener("click", (event) => {
    const btn = event.target.closest(".btn");
    if (!btn) return;

    animateButtonPress(btn);

    const { action, value } = btn.dataset;
    handleAction(action, value);
  });

  // Keyboard support
  document.addEventListener("keydown", (event) => {
    const { key } = event;

    // Prevent default for calculator keys
    const calculatorKeys = "0123456789+-*/.=EnterBackspaceEscape";
    if (calculatorKeys.includes(key) || key === ".") {
      event.preventDefault();
    }

    if (/^[0-9]$/.test(key)) {
      flashKey(`[data-action="number"][data-value="${key}"]`);
      inputNumber(key);
      return;
    }

    if (key === ".") {
      flashKey('[data-action="decimal"]');
      inputDecimal();
      return;
    }

    if (key === "+" || key === "-") {
      const op = key === "+" ? "+" : "-";
      flashKey(`[data-action="operator"][data-value="${op}"]`);
      inputOperator(op);
      return;
    }

    if (key === "*") {
      flashKey('[data-action="operator"][data-value="×"]');
      inputOperator("×");
      return;
    }

    if (key === "/") {
      flashKey('[data-action="operator"][data-value="÷"]');
      inputOperator("÷");
      return;
    }

    if (key === "Enter" || key === "=") {
      flashKey('[data-action="equals"]');
      inputEquals();
      return;
    }

    if (key === "Backspace") {
      flashKey('[data-action="backspace"]');
      inputBackspace();
      return;
    }

    if (key === "Escape") {
      flashKey('[data-action="clear"]');
      clearAll();
    }
  });

  /**
   * Visually flashes a button when triggered via keyboard.
   * @param {string} selector
   */
  function flashKey(selector) {
    const btn = keypad.querySelector(selector);
    if (btn) animateButtonPress(btn);
  }

  // ============================================
  // Initialize
  // ============================================

  updateDisplay();
})();
