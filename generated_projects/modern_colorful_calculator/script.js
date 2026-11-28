// Calculator state variables
let currentInput = '0';
let previousInput = '';
let operator = '';
let shouldResetDisplay = false;

// DOM elements
const displayElement = document.getElementById('display');

// Update display with current input
function updateDisplay() {
    displayElement.textContent = currentInput;
}

// Append number to current input
function appendNumber(number) {
    if (shouldResetDisplay) {
        currentInput = number;
        shouldResetDisplay = false;
    } else {
        if (currentInput === '0' && number !== '.') {
            currentInput = number;
        } else {
            currentInput += number;
        }
    }
    updateDisplay();
}

// Choose operator
function chooseOperator(op) {
    if (currentInput === '') return;
    
    if (previousInput !== '' && operator !== '') {
        calculate();
    }
    
    previousInput = currentInput;
    operator = op;
    shouldResetDisplay = true;
}

// Calculate result
function calculate() {
    if (previousInput === '' || operator === '') return;
    
    const prev = parseFloat(previousInput);
    const curr = parseFloat(currentInput);
    
    if (isNaN(prev) || isNaN(curr)) return;
    
    let result;
    switch (operator) {
        case '+':
            result = prev + curr;
            break;
        case '-':
            result = prev - curr;
            break;
        case '*':
            result = prev * curr;
            break;
        case '/':
            if (curr === 0) {
                currentInput = 'Error';
                previousInput = '';
                operator = '';
                shouldResetDisplay = true;
                updateDisplay();
                return;
            }
            result = prev / curr;
            break;
        default:
            return;
    }
    
    // Handle floating point precision
    currentInput = parseFloat(result.toFixed(10)).toString();
    previousInput = '';
    operator = '';
    shouldResetDisplay = true;
    updateDisplay();
}

// Clear display
function clearDisplay() {
    currentInput = '0';
    previousInput = '';
    operator = '';
    shouldResetDisplay = false;
    updateDisplay();
}

// Delete last character
function deleteLast() {
    if (shouldResetDisplay) return;
    
    if (currentInput.length === 1 || (currentInput.length === 2 && currentInput[0] === '-')) {
        currentInput = '0';
    } else {
        currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
}

// Handle decimal
function handleDecimal() {
    if (shouldResetDisplay) {
        currentInput = '0.';
        shouldResetDisplay = false;
    } else if (!currentInput.includes('.')) {
        currentInput += '.';
    }
    updateDisplay();
}

// Initialize display
updateDisplay();

// Attach event listeners to number buttons
for (let i = 0; i <= 9; i++) {
    const button = document.getElementById('btn-' + i);
    if (button) {
        button.addEventListener('click', function() {
            appendNumber(i.toString());
        });
    }
}

// Operator buttons
document.getElementById('btn-add').addEventListener('click', function() {
    chooseOperator('+');
});

document.getElementById('btn-subtract').addEventListener('click', function() {
    chooseOperator('-');
});

document.getElementById('btn-multiply').addEventListener('click', function() {
    chooseOperator('*');
});

document.getElementById('btn-divide').addEventListener('click', function() {
    chooseOperator('/');
});

// Equals button
document.getElementById('btn-equals').addEventListener('click', function() {
    calculate();
});

// Clear button
document.getElementById('btn-clear').addEventListener('click', function() {
    clearDisplay();
});

// Delete button
document.getElementById('btn-delete').addEventListener('click', function() {
    deleteLast();
});

// Decimal button
document.getElementById('btn-decimal').addEventListener('click', function() {
    handleDecimal();
});

// Keyboard support
document.addEventListener('keydown', function(e) {
    if (e.key >= '0' && e.key <= '9') {
        appendNumber(e.key);
    } else if (e.key === '+') {
        chooseOperator('+');
    } else if (e.key === '-') {
        chooseOperator('-');
    } else if (e.key === '*') {
        chooseOperator('*');
    } else if (e.key === '/') {
        e.preventDefault();
        chooseOperator('/');
    } else if (e.key === 'Enter' || e.key === '=') {
        calculate();
    } else if (e.key === 'Escape') {
        clearDisplay();
    } else if (e.key === 'Backspace') {
        deleteLast();
    } else if (e.key === '.') {
        handleDecimal();
    }
});