/* -------------------------------------------------
   Scientific Calculator Core Logic (script.js)
   ------------------------------------------------- */

/* -------------------- Constants & Helpers -------------------- */
const OPERATORS = {
    '+': { precedence: 2, associativity: 'Left' },
    '-': { precedence: 2, associativity: 'Left' },
    '*': { precedence: 3, associativity: 'Left' },
    '/': { precedence: 3, associativity: 'Left' },
    '^': { precedence: 4, associativity: 'Right' }
};

function isOperator(token) {
    return Object.prototype.hasOwnProperty.call(OPERATORS, token);
}

/* factorial for non‑negative integers */
function factorial(n) {
    n = Math.floor(n);
    if (n < 0) throw new Error('Factorial of negative number');
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
}

/* -------------------- Parser (Shunting‑Yard) -------------------- */
function tokenize(expr) {
    const tokenPattern = /\s*([0-9]*\.?[0-9]+|sin|cos|tan|asin|acos|atan|log|ln|sqrt|!|\+|\-|\*|\/|\^|\(|\))/gi;
    const tokens = [];
    let match;
    while ((match = tokenPattern.exec(expr)) !== null) {
        tokens.push(match[1]);
    }
    return tokens;
}

function infixToRPN(expr) {
    const outputQueue = [];
    const operatorStack = [];
    const functions = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'sqrt'];
    const tokens = tokenize(expr);

    for (const token of tokens) {
        if (!isNaN(token)) {
            // number
            outputQueue.push(token);
        } else if (functions.includes(token)) {
            operatorStack.push(token);
        } else if (token === ',') {
            // not used – placeholder for future extensions
        } else if (isOperator(token)) {
            while (
                operatorStack.length &&
                (isOperator(operatorStack[operatorStack.length - 1]) ||
                    functions.includes(operatorStack[operatorStack.length - 1]))
            ) {
                const top = operatorStack[operatorStack.length - 1];
                if (
                    (isOperator(top) &&
                        ((OPERATORS[token].associativity === 'Left' &&
                            OPERATORS[token].precedence <= OPERATORS[top].precedence) ||
                            (OPERATORS[token].associativity === 'Right' &&
                                OPERATORS[token].precedence < OPERATORS[top].precedence))) ||
                    functions.includes(top)
                ) {
                    outputQueue.push(operatorStack.pop());
                } else {
                    break;
                }
            }
            operatorStack.push(token);
        } else if (token === '(') {
            operatorStack.push(token);
        } else if (token === ')') {
            while (operatorStack.length && operatorStack[operatorStack.length - 1] !== '(') {
                outputQueue.push(operatorStack.pop());
            }
            if (operatorStack.length === 0) {
                throw new Error('Mismatched parentheses');
            }
            operatorStack.pop(); // remove '('
            // if top of stack is a function, pop it onto output
            if (operatorStack.length && functions.includes(operatorStack[operatorStack.length - 1])) {
                outputQueue.push(operatorStack.pop());
            }
        } else if (token === '!') {
            // factorial is a postfix operator
            outputQueue.push(token);
        } else {
            throw new Error(`Unrecognized token: ${token}`);
        }
    }

    while (operatorStack.length) {
        const op = operatorStack.pop();
        if (op === '(' || op === ')') {
            throw new Error('Mismatched parentheses');
        }
        outputQueue.push(op);
    }

    return outputQueue;
}

/* -------------------- Evaluator -------------------- */
function evaluateRPN(rpnArray) {
    const stack = [];

    for (const token of rpnArray) {
        if (!isNaN(token)) {
            stack.push(parseFloat(token));
        } else if (isOperator(token)) {
            if (stack.length < 2) throw new Error('Insufficient values');
            const b = stack.pop();
            const a = stack.pop();
            let res;
            switch (token) {
                case '+': res = a + b; break;
                case '-': res = a - b; break;
                case '*': res = a * b; break;
                case '/':
                    if (b === 0) throw new Error('Division by zero');
                    res = a / b; break;
                case '^': res = Math.pow(a, b); break;
                default: throw new Error(`Unknown operator ${token}`);
            }
            stack.push(res);
        } else if (token === '!') {
            if (stack.length < 1) throw new Error('Insufficient values for factorial');
            const a = stack.pop();
            stack.push(factorial(a));
        } else {
            // functions
            if (stack.length < 1) throw new Error(`Insufficient values for function ${token}`);
            const a = stack.pop();
            let res;
            switch (token) {
                case 'sin':   res = Math.sin(a); break;
                case 'cos':   res = Math.cos(a); break;
                case 'tan':   res = Math.tan(a); break;
                case 'asin':  res = Math.asin(a); break;
                case 'acos':  res = Math.acos(a); break;
                case 'atan':  res = Math.atan(a); break;
                case 'log':   res = Math.log10(a); break;
                case 'ln':    res = Math.log(a); break;
                case 'sqrt':  res = Math.sqrt(a); break;
                default: throw new Error(`Unknown function ${token}`);
            }
            stack.push(res);
        }
    }

    if (stack.length !== 1) throw new Error('Invalid expression');
    return stack[0];
}

/* -------------------- State Management -------------------- */
const calculatorState = {
    expression: '',
    memory: 0,
    lastResult: null,
    error: null
};

/* -------------------- DOM References -------------------- */
const displayEl = document.getElementById('display');
const secondaryDisplayEl = document.getElementById('secondary-display');

let keyboardEnabled = true;

function updateDisplay() {
    if (displayEl) {
        displayEl.value = calculatorState.expression || '0';
    }
    if (secondaryDisplayEl) {
        if (calculatorState.error) {
            secondaryDisplayEl.textContent = calculatorState.error;
        } else if (calculatorState.memory !== 0) {
            secondaryDisplayEl.textContent = `M: ${calculatorState.memory}`;
        } else {
            secondaryDisplayEl.textContent = '';
        }
    }
}

function appendToExpression(value) {
    calculatorState.error = null;
    if (calculatorState.lastResult !== null && /^[0-9.(a-z]/i.test(value)) {
        calculatorState.expression = '';
    }
    calculatorState.lastResult = null;
    calculatorState.expression += value;
    updateDisplay();
}

function clearAll() {
    calculatorState.expression = '';
    calculatorState.lastResult = null;
    calculatorState.error = null;
    updateDisplay();
}

function backspace() {
    calculatorState.error = null;
    calculatorState.lastResult = null;
    calculatorState.expression = calculatorState.expression.slice(0, -1);
    updateDisplay();
}

function normalizeExpression(expr) {
    // Handle unary minus at start, after '(', or after an operator by inserting 0
    return expr.replace(/(^|[+\-*/^(])-/g, '$10-');
}

function evaluateCurrent() {
    if (!calculatorState.expression.trim()) return null;
    const normalized = normalizeExpression(calculatorState.expression);
    const rpn = infixToRPN(normalized);
    const result = evaluateRPN(rpn);
    if (!Number.isFinite(result)) {
        throw new Error('Math error');
    }
    return parseFloat(result.toFixed(10));
}

function calculate() {
    if (!calculatorState.expression.trim()) return;
    try {
        const result = evaluateCurrent();
        calculatorState.expression = String(result);
        calculatorState.lastResult = result;
        calculatorState.error = null;
    } catch (err) {
        calculatorState.error = err.message || 'Invalid expression';
    }
    updateDisplay();
}

function getCurrentNumericValue() {
    if (!calculatorState.expression.trim()) return 0;
    const num = Number(calculatorState.expression);
    if (!Number.isNaN(num)) return num;
    return evaluateCurrent();
}

/* -------------------- Button Bindings -------------------- */
const appendMap = {
    'btn-0': '0', 'btn-1': '1', 'btn-2': '2', 'btn-3': '3', 'btn-4': '4',
    'btn-5': '5', 'btn-6': '6', 'btn-7': '7', 'btn-8': '8', 'btn-9': '9',
    'btn-decimal': '.',
    'btn-add': '+',
    'btn-subtract': '-',
    'btn-multiply': '*',
    'btn-divide': '/',
    'btn-power': '^',
    'btn-open-parenthesis': '(',
    'btn-close-parenthesis': ')',
    'btn-sin': 'sin(',
    'btn-cos': 'cos(',
    'btn-tan': 'tan(',
    'btn-arcsin': 'asin(',
    'btn-arccos': 'acos(',
    'btn-arctan': 'atan(',
    'btn-log': 'log(',
    'btn-ln': 'ln(',
    'btn-sqrt': 'sqrt(',
    'btn-factorial': '!'
};

Object.entries(appendMap).forEach(([id, value]) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => appendToExpression(value));
});

document.getElementById('btn-clear')?.addEventListener('click', clearAll);
document.getElementById('btn-backspace')?.addEventListener('click', backspace);
document.getElementById('btn-equals')?.addEventListener('click', calculate);

document.getElementById('btn-mc')?.addEventListener('click', () => {
    calculatorState.memory = 0;
    calculatorState.error = null;
    updateDisplay();
});

document.getElementById('btn-mr')?.addEventListener('click', () => {
    appendToExpression(String(calculatorState.memory));
});

document.getElementById('btn-mplus')?.addEventListener('click', () => {
    try {
        calculatorState.memory += getCurrentNumericValue();
        calculatorState.error = null;
    } catch (err) {
        calculatorState.error = err.message;
    }
    updateDisplay();
});

document.getElementById('btn-mminus')?.addEventListener('click', () => {
    try {
        calculatorState.memory -= getCurrentNumericValue();
        calculatorState.error = null;
    } catch (err) {
        calculatorState.error = err.message;
    }
    updateDisplay();
});

document.getElementById('btn-keyboard-toggle')?.addEventListener('click', () => {
    keyboardEnabled = !keyboardEnabled;
    if (secondaryDisplayEl) {
        secondaryDisplayEl.textContent = keyboardEnabled ? 'Keyboard: ON' : 'Keyboard: OFF';
    }
});

document.addEventListener('keydown', (e) => {
    if (!keyboardEnabled) return;
    const key = e.key;
    if (/^[0-9.+\-*/^()!]$/.test(key)) {
        appendToExpression(key);
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculate();
    } else if (key === 'Backspace') {
        e.preventDefault();
        backspace();
    } else if (key === 'Escape') {
        clearAll();
    }
});

updateDisplay();
