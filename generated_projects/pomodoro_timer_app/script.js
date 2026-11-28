document.addEventListener('DOMContentLoaded', () => {
    let timerValue = 25 * 60; // 25 minutes in seconds
    let workSessionCount = 0;
    let breakSessionCount = 0;
    let isTimerRunning = false;
    let isWorkSession = true;
    let intervalId = null;

    const timerDisplay = document.getElementById('timer');
    const startStopButton = document.getElementById('start-stop-button');
    const resetButton = document.getElementById('reset-button');
    const workSessionDisplay = document.getElementById('work-sessions');
    const breakSessionDisplay = document.getElementById('break-sessions');
    const sessionLabel = document.getElementById('session-type');

    function updateDisplay() {
        const minutes = Math.floor(timerValue / 60);
        const seconds = timerValue % 60;
        if (timerDisplay) {
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        if (workSessionDisplay) workSessionDisplay.textContent = workSessionCount;
        if (breakSessionDisplay) breakSessionDisplay.textContent = breakSessionCount;
        if (sessionLabel) {
            sessionLabel.textContent = isWorkSession ? 'Focus Session' : 'Break Time';
            sessionLabel.style.color = isWorkSession ? '#f43f5e' : '#10b981';
        }
    }

    function startTimer() {
        if (!isTimerRunning) {
            isTimerRunning = true;
            intervalId = setInterval(updateTimer, 1000);
            startStopButton.textContent = 'Pause';
            startStopButton.style.backgroundColor = '#f59e0b';
        }
    }

    function stopTimer() {
        if (isTimerRunning) {
            isTimerRunning = false;
            clearInterval(intervalId);
            startStopButton.textContent = 'Start';
            startStopButton.style.backgroundColor = '#e11d48';
        }
    }

    function resetTimer() {
        stopTimer();
        isWorkSession = true;
        timerValue = 25 * 60;
        workSessionCount = 0;
        breakSessionCount = 0;
        updateDisplay();
    }

    function updateTimer() {
        if (timerValue > 0) {
            timerValue -= 1;
            updateDisplay();
        } else {
            stopTimer();
            if (isWorkSession) {
                workSessionCount++;
                isWorkSession = false;
                timerValue = 5 * 60; // 5 minute break
            } else {
                breakSessionCount++;
                isWorkSession = true;
                timerValue = 25 * 60; // 25 minute work session
            }
            updateDisplay();
            startTimer();
        }
    }

    startStopButton.addEventListener('click', () => {
        if (isTimerRunning) {
            stopTimer();
        } else {
            startTimer();
        }
    });

    resetButton.addEventListener('click', resetTimer);

    updateDisplay();
});