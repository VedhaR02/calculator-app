
// GET HTML ELEMENTS
const currentOperand = document.getElementById("current-operand");
const previousOperand = document.getElementById("previous-operand");
const buttons = document.querySelectorAll(".buttons button");

// CALCULATOR VARIABLES
let currentValue = "0";
let previousValue = "";
let operator = null;
let shouldResetScreen = false;
let completedExpression = "";

// UPDATE DISPLAY
function updateDisplay() {
    currentOperand.textContent = currentValue;

    if (operator !== null) {
        previousOperand.textContent = shouldResetScreen
            ? `${previousValue} ${operator}`
            : `${previousValue} ${operator} ${currentValue}`;
    } else {
        previousOperand.textContent = completedExpression;
    }
}

// SAVE CALCULATION IN LOCAL STORAGE
function saveHistory(expression, result) {
    let history = JSON.parse(
        localStorage.getItem("calculatorHistory") || "[]"
    );

    history.unshift({
        expression: expression,
        result: result
    });

    localStorage.setItem(
        "calculatorHistory",
        JSON.stringify(history)
    );
}

// ADD NUMBERS
function appendNumber(number) {
    if (
        currentValue === "Cannot divide by zero" ||
        currentValue === "Error"
    ) {
        currentValue = "0";
        completedExpression = "";
        shouldResetScreen = false;
    }

    if (shouldResetScreen) {
        if (operator === null) {
            completedExpression = "";
        }

        currentValue = number === "." ? "0." : number;
        shouldResetScreen = false;
    } else {
        if (number === "." && currentValue.includes(".")) return;

        currentValue =
            currentValue === "0" && number !== "."
                ? number
                : currentValue + number;
    }

    updateDisplay();
}

// SELECT OPERATOR
function chooseOperator(selectedOperator) {
    if (
        currentValue === "Cannot divide by zero" ||
        currentValue === "Error"
    ) return;

    if (operator !== null && !shouldResetScreen) {
        calculate();
    }

    previousValue = currentValue;
    operator = selectedOperator;
    completedExpression = "";
    shouldResetScreen = true;

    updateDisplay();
}

// CALCULATE
function calculate() {
    if (operator === null || shouldResetScreen) return;

    const first = parseFloat(previousValue);
    const second = parseFloat(currentValue);

    const expression = `${previousValue} ${operator} ${currentValue}`;

    let result;

    switch (operator) {
        case "+":
            result = first + second;
            break;

        case "-":
            result = first - second;
            break;

        case "*":
            result = first * second;
            break;

        case "/":
            if (second === 0) {
                currentValue = "Cannot divide by zero";
                completedExpression = expression;
                operator = null;
                previousValue = "";
                shouldResetScreen = true;
                updateDisplay();
                return;
            }

            result = first / second;
            break;

        case "%":
            result = first % second;
            break;

        default:
            return;
    }

    if (!Number.isFinite(result)) {
        currentValue = "Error";
        completedExpression = expression;
    } else {
        currentValue = String(Number(result.toFixed(8)));
        completedExpression = expression;

        // Save successful calculation
        saveHistory(expression, currentValue);
    }

    operator = null;
    previousValue = "";
    shouldResetScreen = true;

    updateDisplay();
}

// CLEAR CALCULATOR
function clearCalculator() {
    currentValue = "0";
    previousValue = "";
    operator = null;
    shouldResetScreen = false;
    completedExpression = "";

    updateDisplay();
}

// DELETE LAST DIGIT
function deleteNumber() {
    if (shouldResetScreen) return;

    if (
        currentValue === "Cannot divide by zero" ||
        currentValue === "Error"
    ) {
        clearCalculator();
        return;
    }

    currentValue =
        currentValue.length > 1
            ? currentValue.slice(0, -1)
            : "0";

    if (currentValue === "-") {
        currentValue = "0";
    }

    updateDisplay();
}

// BUTTON EVENTS
buttons.forEach(button => {
    button.addEventListener("click", () => {
        if (button.dataset.number !== undefined) {
            appendNumber(button.dataset.number);
        }

        if (button.dataset.operator) {
            chooseOperator(button.dataset.operator);
        }

        if (button.dataset.action === "calculate") {
            calculate();
        }

        if (button.dataset.action === "clear") {
            clearCalculator();
        }

        if (button.dataset.action === "delete") {
            deleteNumber();
        }
    });
});

// KEYBOARD SUPPORT
document.addEventListener("keydown", event => {
    const key = event.key;

    if (key >= "0" && key <= "9") {
        appendNumber(key);
    } else if (key === ".") {
        appendNumber(".");
    } else if (["+", "-", "*", "/", "%"].includes(key)) {
        chooseOperator(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        event.preventDefault();
        deleteNumber();
    } else if (key === "Escape") {
        clearCalculator();
    }
});

// INITIAL DISPLAY
updateDisplay();
