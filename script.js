// ==== 登入UI元素 ====
const loginContainer = document.querySelector('.login-container');
const passwordInput = document.getElementById('password-input');
const loginBtn = document.getElementById('login-btn');
const loginStatusEl = document.getElementById('login-status');
const appContainer = document.querySelector('.app-container');

// ==== 登入密碼 ====
const validPasswords = ['trial1', 'trial2', 'trial3', 'trial4', 'trial5'];
let isAppDisabled = false;

// ==== 登入邏輯 ====
function checkPassword() {
    const enteredPassword = passwordInput.value;
    if (validPasswords.includes(enteredPassword)) {
        loginContainer.style.display = 'none';
        appContainer.style.display = 'block';
        initializeApp();
    } else {
        loginStatusEl.textContent = '密碼錯誤，請重新輸入';
        loginStatusEl.style.color = '#ff6347';
    }
}

loginBtn.addEventListener('click', checkPassword);

// 允許按 Enter 鍵登入
passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        checkPassword();
    }
});


// ==== UI 元素 (應用程式) ====
const historyEl = document.getElementById('history');
const probBEl = document.getElementById('prob-B');
const probPEl = document.getElementById('prob-P');
const probTEl = document.getElementById('prob-T');
const suggestionEl = document.getElementById('suggestion');

const btnB = document.getElementById('btn-B');
const btnP = document.getElementById('btn-P');
const btnT = document.getElementById('btn-T');
const btnUndo = document.getElementById('btn-undo');
const btnReset = document.getElementById('btn-reset');

const currentCapitalEl = document.getElementById('current-capital');
const currentStakeEl = document.getElementById('current-stake');
const lossStreakEl = document.getElementById('loss-streak');
const totalProfitEl = document.getElementById('total-profit');
const timeRemainingEl = document.getElementById('time-remaining');
const setCapital5000Btn = document.getElementById('set-capital-5000');
const setCapital10000Btn = document.getElementById('set-capital-10000');
const setCapital20000Btn = document.getElementById('set-capital-20000');
const setCapital30000Btn = document.getElementById('set-capital-30000');
const setCapital40000Btn = document.getElementById('set-capital-40000');
const setCapital50000Btn = document.getElementById('set-capital-50000');
const btnWin = document.getElementById('btn-win');
const btnLose = document.getElementById('btn-lose');

const allButtons = [btnB, btnP, btnT, btnUndo, btnReset, btnWin, btnLose, setCapital5000Btn, setCapital10000Btn, setCapital20000Btn, setCapital30000Btn, setCapital40000Btn, setCapital50000Btn];

const canvasBigRoad = document.getElementById('canvas-bigRoad');

// ==== 全域變數 ====
let gameHistory = [];
let aiPredictor;

let initialCapital = 10000;
let currentCapital = initialCapital;
let baseStake;
let lossStreak = 0;
let totalProfit = 0;
const profitLimit = initialCapital * 0.05 * 5; // 5% of capital, 5 times

// ==== 核心邏輯函式 ====
function initializeModel() {
    if (typeof brain !== 'undefined') {
        aiPredictor = new brain.NeuralNetwork();
        const trainingData = [
            { input: [1, 0, 1, 0], output: [1, 0, 0] },
            { input: [0, 1, 0, 1], output: [0, 1, 0] },
            { input: [1, 1, 1, 1], output: [1, 0, 0] },
            { input: [0, 0, 0, 0], output: [0, 1, 0] },
            { input: [1, 1, 0, 0], output: [1, 0, 0] },
            { input: [1, 0, 0, 1], output: [1, 0, 0] }
        ];
        aiPredictor.train(trainingData);
        
        setInitialCapital(initialCapital);
    } else {
        console.error('Brain.js library is not loaded. Please check your HTML script tag.');
        suggestionEl.innerHTML = 'AI 模組載入失敗，請檢查主控台';
    }
}

function setInitialCapital(amount) {
    initialCapital = amount;
    currentCapital = initialCapital;
    baseStake = initialCapital * 0.05;
    lossStreak = 0;
    totalProfit = 0;
    updateUI();
}

function calculateStake() {
    switch(lossStreak) {
        case 0:
            return initialCapital * 0.05; // 第一關：本金的 5%
        case 1:
            return initialCapital * 0.15; // 第二關：本金的 15%
        case 2:
            return initialCapital * 0.30; // 第三關：本金的 30%
        case 3:
            return initialCapital * 0.50; // 第四關：本金的 50%
        default:
            return 0; // 四關都輸則不建議下注
    }
}

function predictNextResult() {
    if (isAppDisabled) {
        currentStakeEl.textContent = '0.00';
        suggestionEl.innerHTML = `程式已停止運作`;
        return;
    }

    if (lossStreak >= 4) {
        suggestionEl.innerHTML = `四關皆敗，下注建議：休息`;
        currentStakeEl.textContent = '0.00';
        return;
    }

    if (!aiPredictor) {
        suggestionEl.innerHTML = 'AI 模組載入失敗，請檢查主控台';
        return;
    }

    if (gameHistory.length < 4) {
        probBEl.textContent = '—';
        probPEl.textContent = '—';
        probTEl.textContent = '—';
        suggestionEl.innerHTML = '請輸入至少四局紀錄';
        return;
    }

    const lastFour = gameHistory.slice(-4);
    const input = lastFour.flatMap(result => {
        if (result === 'B') return [1];
        if (result === 'P') return [0];
        return [0.5];
    });

    const predictionOutput = aiPredictor.run(input);
    const [probB, probP, probT] = predictionOutput;

    probBEl.textContent = (probB * 100).toFixed(2);
    probPEl.textContent = (probP * 100).toFixed(2);
    probTEl.textContent = (probT * 100).toFixed(2);

    const probabilities = [
        { label: '莊家', value: probB },
        { label: '閒家', value: probP },
        { label: '和局', value: probT }
    ];

    probabilities.sort((a, b) => b.value - a.value);

    const highestProb = probabilities[0];
    const secondHighestProb = probabilities[1];
    
    const probDifference = highestProb.value - secondHighestProb.value;
    let suggestedBet = '觀望';
    
    const bankerCount = gameHistory.filter(result => result === 'B').length;
    const playerCount = gameHistory.filter(result => result === 'P').length;
    const bpDifference = Math.abs(bankerCount - playerCount);
    
    const probThreshold = (bpDifference <= 3) ? 0.45 : 0.3;

    if (probDifference > probThreshold) {
        if (gameHistory.length <= 26) {
            suggestedBet = `建議下注：${highestProb.label}`;
        } else {
            if (highestProb.label === '莊家') {
                suggestedBet = '建議下注：閒家';
            } else if (highestProb.label === '閒家') {
                suggestedBet = '建議下注：莊家';
            } else {
                suggestedBet = '觀望';
            }
        }
    }

    const currentStake = calculateStake();
    currentStakeEl.textContent = currentStake.toFixed(2);

    suggestionEl.innerHTML = `${highestProb.label} 勝率：${(highestProb.value * 100).toFixed(2)}%<br>下注建議：${suggestedBet} <br> 下注金額: ${currentStake.toFixed(2)}`;
}

function handleWin() {
    if (isAppDisabled) return;
    const stake = calculateStake();
    currentCapital += stake;
    totalProfit += stake;
    lossStreak = 0;
    updateUI();
}

function handleLose() {
    if (isAppDisabled) return;
    const stake = calculateStake();
    currentCapital -= stake;
    totalProfit -= stake;
    lossStreak++;
    updateUI();
}

function handleResult(result) {
    if (isAppDisabled) return;
    gameHistory.push(result);
    updateUI();
}

function handleUndo() {
    if (isAppDisabled) return;
    if (gameHistory.length > 0) {
        gameHistory.pop();
        updateUI();
    }
}

function handleReset() {
    if (isAppDisabled) return;
    gameHistory = [];
    lossStreak = 0;
    currentCapital = initialCapital;
    totalProfit = 0;
    updateUI();
}

function checkAndDisableApp() {
    if (isAppDisabled) return;

    if (totalProfit >= profitLimit) {
        disableApp('已達盈利目標，程式停止運作');
        return;
    }
}

function disableApp(reason) {
    isAppDisabled = true;
    allButtons.forEach(btn => btn.disabled = true);
    if (reason) {
        suggestionEl.innerHTML = `程式已停止運作：${reason}`;
    } else {
        suggestionEl.innerHTML = `程式已停止運作`;
    }
}

function updateUI() {
    historyEl.textContent = gameHistory.length > 0 ? gameHistory.join(' ') : '—';
    currentCapitalEl.textContent = currentCapital.toFixed(2);
    lossStreakEl.textContent = lossStreak;
    totalProfitEl.textContent = totalProfit.toFixed(2); // 修正：總盈利現在會正確顯示
    checkAndDisableApp();
    predictNextResult();
}

function handleCapitalButtonClick(e) {
    if (isAppDisabled) return;
    document.querySelectorAll('.button-group .neon-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.classList.add('active');

    const amount = parseInt(e.target.textContent.replace(/,/g, ''), 10);
    setInitialCapital(amount);
}

// 綁定事件監聽器
function initializeApp() {
    isAppDisabled = false;
    allButtons.forEach(btn => btn.disabled = false);
    initializeModel();

    btnB.addEventListener('click', () => handleResult('B'));
    btnP.addEventListener('click', () => handleResult('P'));
    btnT.addEventListener('click', () => handleResult('T'));
    btnUndo.addEventListener('click', handleUndo);
    btnReset.addEventListener('click', handleReset);

    btnWin.addEventListener('click', handleWin);
    btnLose.addEventListener('click', handleLose);

    setCapital5000Btn.addEventListener('click', handleCapitalButtonClick);
    setCapital10000Btn.addEventListener('click', handleCapitalButtonClick);
    setCapital20000Btn.addEventListener('click', handleCapitalButtonClick);
    setCapital30000Btn.addEventListener('click', handleCapitalButtonClick);
    setCapital40000Btn.addEventListener('click', handleCapitalButtonClick);
    setCapital50000Btn.addEventListener('click', handleCapitalButtonClick);

    updateUI();

    // 10分鐘試用時間
    let timeInSeconds = 600; // 10 minutes
    const timer = setInterval(() => {
        timeInSeconds--;
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = timeInSeconds % 60;
        timeRemainingEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeInSeconds <= 0) {
            clearInterval(timer);
            disableApp('試用時間已到');
        }
    }, 1000);
}