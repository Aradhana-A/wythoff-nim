let pileA = 10;
let pileB = 7;

let currentPlayer = 1;
let gameMode = "human";

let gameStarted = false;


// HTML elements

const setupScreen = document.getElementById("setupScreen");
const gameScreen = document.getElementById("gameScreen");

const startBtn = document.getElementById("startBtn");
const submitMoveBtn = document.getElementById("submitMoveBtn");
const restartBtn = document.getElementById("restartBtn");
const popupRestartBtn = document.getElementById("popupRestartBtn");

const pileAInput = document.getElementById("pileAInput");
const pileBInput = document.getElementById("pileBInput");

const pileACount = document.getElementById("pileACount");
const pileBCount = document.getElementById("pileBCount");

const pileAVisual = document.getElementById("pileAVisual");
const pileBVisual = document.getElementById("pileBVisual");

const removeA = document.getElementById("removeA");
const removeB = document.getElementById("removeB");

const turnDisplay = document.getElementById("turnDisplay");
const statusText = document.getElementById("statusText");
const fullscreenBtn = document.getElementById("fullscreenBtn");

// Start game button

startBtn.addEventListener("click", () => {

    pileA = Number(pileAInput.value);
    pileB = Number(pileBInput.value);

    if (pileA < 0 || pileB < 0) {
        alert("Number of coins cannot be negative");
        return;
    }

    const selectedMode = document.querySelector(
        'input[name="mode"]:checked'
    );

    gameMode = selectedMode.value;

    currentPlayer = 1;
    gameStarted = true;

    setupScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    statusText.innerText =
        "Remove coins from one pile or the same amount from both piles.";

    renderGame();

});


// Submit move button

submitMoveBtn.addEventListener("click", () => {

    if (!gameStarted) return;

    let removeFromA = Number(removeA.value);
    let removeFromB = Number(removeB.value);


    if (!validMove(removeFromA, removeFromB)) {

        statusText.innerText =
            "Invalid move! Try again.";

        return;
    }


    pileA -= removeFromA;
    pileB -= removeFromB;

    document.getElementById("moveDisplay").innerText =
    "Last Move: Player " + currentPlayer +
    " removed " + removeFromA +
    " from Pile A and " +
    removeFromB +
    " from Pile B";

    removeA.value = 0;
    removeB.value = 0;

// Clear previous invalid move message
statusText.innerText =
    "Move successful!";


    renderGame();


    if (checkWinner()) {
        return;
    }


    switchTurn();


    if (gameMode === "ai" && currentPlayer === 2) {

        setTimeout(() => {

            aiMove();

        }, 700);

    }

});
// Restart game

restartBtn.addEventListener("click", () => {

    gameStarted = false;
    submitMoveBtn.disabled = false;

    pileA = 10;
    pileB = 7;

    currentPlayer = 1;

    gameScreen.classList.add("hidden");
    setupScreen.classList.remove("hidden");

    document.body.className = "";

});

popupRestartBtn.addEventListener("click", () => {

    document.getElementById("winPopup").style.display = "none";

    gameStarted = false;

    submitMoveBtn.disabled = false;

    pileA = 10;
    pileB = 7;

    currentPlayer = 1;

    gameScreen.classList.add("hidden");
    setupScreen.classList.remove("hidden");

    document.body.className = "";

});
// Validate Wythoff Nim move

function validMove(a, b) {

    if (a < 0 || b < 0)
        return false;


    if (a === 0 && b === 0)
        return false;


    // Removing from only pile A

    if (a > 0 && b === 0) {

        return a <= pileA;

    }


    // Removing from only pile B

    if (b > 0 && a === 0) {

        return b <= pileB;

    }


    // Removing same number from both piles

    if (a === b && a > 0) {

        return a <= pileA && b <= pileB;

    }


    return false;

}



// Render complete game state

function renderGame() {


    pileACount.innerText = pileA;
    pileBCount.innerText = pileB;


    pileAVisual.innerText =
        createCoins(pileA);


    pileBVisual.innerText =
        createCoins(pileB);


    updateTurnDisplay();

}



// Create coin emoji pile

function createCoins(number) {

    let coins = "";

    for (let i = 0; i < number; i++) {

        coins += "🪙 ";

    }

    return coins;

}



// Change player turn display and background

function updateTurnDisplay() {


    document.body.className = "";


    if (currentPlayer === 1) {

        turnDisplay.innerText =
            "Player 1's Turn";

        document.body.classList.add(
            "player1Turn"
        );

    }


    else if (gameMode === "ai") {

        turnDisplay.innerText =
            "AI's Turn";

        document.body.classList.add(
            "aiTurn"
        );

    }


    else {

        turnDisplay.innerText =
            "Player 2's Turn";

        document.body.classList.add(
            "player2Turn"
        );

    }

}



// Switch players

function switchTurn() {


    if (currentPlayer === 1) {

        currentPlayer = 2;

    }

    else {

        currentPlayer = 1;

    }


    updateTurnDisplay();

}
// Check if game has ended

function checkWinner() {

    if (pileA === 0 && pileB === 0) {

        let winner;


        if (gameMode === "ai") {

            winner =
                currentPlayer === 1
                ? "Player 1"
                : "AI";

        }

        else {

            winner =
                currentPlayer === 1
                ? "Player 1"
                : "Player 2";

        }


        statusText.innerText =
    "Game Over!";

document.getElementById("winnerText").innerText =
    "🎉 " + winner + " Wins!";

document.getElementById("winPopup").style.display =
    "flex";


        gameStarted = false;

        submitMoveBtn.disabled = true;


        return true;

    }


    return false;

}



// Perfect AI move using Wythoff Nim

function aiMove() {


    let move =
        findWinningMove(pileA, pileB);


    pileA -= move.a;
    pileB -= move.b;

    document.getElementById("moveDisplay").innerText =
    "Last Move: AI removed " +
    move.a +
    " from Pile A and " +
    move.b +
    " from Pile B";

    statusText.innerText =
        "AI removed coins.";


    renderGame();


    if (checkWinner()) {
        return;
    }


    switchTurn();

}



// Find optimal move

function findWinningMove(a, b) {


    // Try every possible move

    for (let i = 0; i <= a; i++) {


        for (let j = 0; j <= b; j++) {


            if (!validMoveForState(a, b, i, j))
                continue;


            let newA = a - i;
            let newB = b - j;


            if (isColdPosition(newA, newB)) {


                return {
                    a: i,
                    b: j
                };

            }

        }

    }


    // If no winning move exists

    // make any legal move

    if (a > 0) {

        return {
            a: 1,
            b: 0
        };

    }


    return {
        a: 0,
        b: 1
    };

}



// Check valid move for AI search

function validMoveForState(a, b, x, y) {


    if (x === 0 && y === 0)
        return false;


    if (x > 0 && y === 0)
        return true;


    if (y > 0 && x === 0)
        return true;


    if (x === y)
        return true;


    return false;

}



// Check Wythoff cold position

function isColdPosition(a, b) {


    let small = Math.min(a, b);
    let large = Math.max(a, b);


    let diff = large - small;


    let golden =
        Math.floor(
            small * ((1 + Math.sqrt(5)) / 2)
        );


    return diff === golden;

}
// fullscreenBtn.addEventListener("click", () => {

//     if (!document.fullscreenElement) {

//         document.documentElement.requestFullscreen();

//     }

//     else {

//         document.exitFullscreen();

//     }

// });
// document.addEventListener("fullscreenchange", () => {

//     if (document.fullscreenElement) {

//         fullscreenBtn.innerHTML = "⤢";

//         fullscreenBtn.title = "Exit Full Screen";

//     }

//     else {

//         fullscreenBtn.innerHTML = "⛶";

//         fullscreenBtn.title = "Enter Full Screen";

//     }

// });
fullscreenBtn.addEventListener("click", () => {
    alert("Clicked!");
});