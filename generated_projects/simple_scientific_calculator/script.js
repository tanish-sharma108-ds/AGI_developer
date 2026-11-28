document.addEventListener('DOMContentLoaded', () => {
    const expressionEl = document.getElementById('expression');
    const resultEl = document.getElementById('result');
    const keypad = document.querySelector('.keypad');

    let currentInput = '';
    let previousInput = '';
    let operation = null;
    let lastExpression = '';
    let overwrite = false;

    function render() {
        let expr = '';
        if (operation) {
            expr = `${previousInput} ${operation}`;
        } else if (lastExpression && overwrite) {
            expr = lastExpression;
        }

        if (expressionEl) expressionEl.textContent = expr;
        if (resultEl) resultEl.textContent = currentInput || '0';
    }

    function appendDigit(digit) {
        if (overwrite) {
            currentInput = digit;
            overwrite = false;
            lastExpression = '';
            return;
        }
        if (digit === '0' && currentInput === '0') return;
        currentInput += digit;
    }

    function appendDecimal() {
        if (overwrite) {
            currentInput = '0.';
            overwrite = false;
            lastExpression = '';
            return;
        }
        if (!currentInput.includes('.')) {
            currentInput = (currentInput || '0') + '.';
        }
    }

    function setOperation(op) {
        if (currentInput === '' && previousInput === '') return;

        if (previousInput !== '' && currentInput !== '') {
            compute();
        }

        operation = op;
        if (currentInput !== '') {
            previousInput = currentInput;
            currentInput = '';
        }
        overwrite = false;
        lastExpression = '';
    }

    function compute() {
        let prev = parseFloat(previousInput);
        let current = parseFloat(currentInput);

        if (!isNaN(prev) && isNaN(current) && operation) {
            current = prev;
            currentInput = prev.toString();
        }

        if (isNaN(prev) || isNaN(current)) return;

        let result = 0;
        switch (operation) {
            case '+': result = prev + current; break;
            case '-': result = prev - current; break;
            case '*': result = prev * current; break;
            case '/': 
                result = current === 0 ? 'Error: Div 0' : prev / current; 
                break;
            case '^': result = Math.pow(prev, current); break;
            default: return;
        }

        lastExpression = `${previousInput} ${operation} ${currentInput} =`;
        currentInput = typeof result === 'number' ? parseFloat(result.toFixed(8)).toString() : result;
        operation = null;
        previousInput = '';
        overwrite = true;
    }

    function applyScientific(func) {
        let val = parseFloat(currentInput || previousInput || '0');
        let res = 0;
        switch (func) {
            case 'sin': res = Math.sin((val * Math.PI) / 180); break; // Degree mode
            case 'cos': res = Math.cos((val * Math.PI) / 180); break;
            case 'tan': res = Math.tan((val * Math.PI) / 180); break;
            case 'sqrt': res = val >= 0 ? Math.sqrt(val) : 'Error'; break;
            case 'log': res = val > 0 ? Math.log10(val) : 'Error'; break;
            case 'ln': res = val > 0 ? Math.log(val) : 'Error'; break;
        }

        lastExpression = `${func}(${val}) =`;
        currentInput = typeof res === 'number' ? parseFloat(res.toFixed(8)).toString() : res;
        operation = null;
        previousInput = '';
        overwrite = true;
    }

    function clearAll() {
        currentInput = '';
        previousInput = '';
        operation = null;
        lastExpression = '';
        overwrite = false;
    }

    if (keypad) {
        keypad.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;

            const action = btn.dataset.action;
            const text = btn.textContent.trim();

            switch (action) {
                case 'digit': appendDigit(text); break;
                case 'decimal': appendDecimal(); break;
                case 'operator': setOperation(text); break;
                case 'power': setOperation('^'); break;
                case 'equals': compute(); break;
                case 'clear': clearAll(); break;
                case 'sin':
                case 'cos':
                case 'tan':
                case 'sqrt':
                case 'log':
                case 'ln':
                    applyScientific(action);
                    break;
            }
            render();
        });
    }

    document.addEventListener('keydown', (e) => {
        const key = e.key;
        if (key >= '0' && key <= '9') appendDigit(key);
        else if (key === '.') appendDecimal();
        else if (['+', '-', '*', '/'].includes(key)) setOperation(key);
        else if (key === 'Enter' || key === '=') { e.preventDefault(); compute(); }
        else if (key === 'Escape') clearAll();
        render();
    });

    render();
});