class Card {
    constructor(id, level, mass, isJoker = false, isLeica = false, hasN = false, imagePath = '') {
        this.id = id;
        this.level = level;
        this.mass = mass; // 'a', 'b', 'c'
        this.isJoker = isJoker;
        this.isLeica = isLeica;
        this.hasN = hasN;
        this.imagePath = imagePath;
        this.owner = null; // 'user' or 'computer'
        this.faceUp = false;
        this.played = false;
    }

    getDisplayName() {
        if (this.isJoker) return "JOKER";
        if (this.isLeica) return "LEICA";
        return `LV.${this.level}`;
    }

    getDisplayMass() {
        if (this.isJoker || this.isLeica) return "";
        let text = `Mass: ${this.mass.toUpperCase()}`;
        if (this.hasN) text += " (N)";
        return text;
    }
}

class Deck {
    constructor() {
        this.cards = [];
        this.init();
    }

    init() {
        const definitions = [
            { l: 1, m: 'a', n: false, img: 'images/card_level_1.svg' },
            { l: 2, m: 'a', n: false, img: 'images/card_level_2.svg' },
            { l: 3, m: 'a', n: true, img: 'images/card_level_3_a_N.svg' },
            { l: 3, m: 'b', n: true, img: 'images/card_level_3_b_N.svg' },
            { l: 3, m: 'c', n: true, img: 'images/card_level_3_c_N.svg' },
            { l: 4, m: 'a', n: true, img: 'images/card_level_4_a_N.svg' },
            { l: 4, m: 'b', n: true, img: 'images/card_level_4_b_N.svg' },
            { l: 5, m: 'a', n: false, img: 'images/card_level_5_a.svg' },
            { l: 5, m: 'b', n: false, img: 'images/card_level_5_b.svg' },
            { l: 6, m: 'a', n: false, img: 'images/card_level_6_a.svg' },
            { l: 6, m: 'b', n: false, img: 'images/card_level_6_b.svg' },
            { l: 6, m: 'c', n: false, img: 'images/card_level_6_c.svg' },
        ];

        let idCounter = 1;

        // Helper to add a full set
        const addSet = (owner) => {
            definitions.forEach(def => {
                const card = new Card(idCounter++, def.l, def.m, false, false, def.n, def.img);
                card.owner = owner;
                this.cards.push(card);
            });
            // Add Joker
            const joker = new Card(idCounter++, 0, '', true, false, false, 'images/card_level_joker.svg');
            joker.owner = owner;
            this.cards.push(joker);

            // Add Leica
            const leica = new Card(idCounter++, 0, '', false, true, false, 'images/card_level_leica_.svg');
            leica.owner = owner;
            this.cards.push(leica);
        };

        // Add User Set (14 cards)
        addSet('user');
        // Add Computer Set (14 cards)
        addSet('computer');
    }

    deal() {
        // Split deck into two hands of 14
        const mid = this.cards.length / 2;
        const userHand = this.cards.slice(0, mid);
        const computerHand = this.cards.slice(mid);

        this.shuffleArray(userHand);
        this.shuffleArray(computerHand);

        return { userHand, computerHand };
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

class Game {
    constructor() {
        this.deck = new Deck();
        const hands = this.deck.deal();
        this.userHand = hands.userHand;
        this.computerHand = hands.computerHand;

        this.userScore = 0;
        this.computerScore = 0;
        this.currentRound = 1;
        this.maxRounds = 14;

        this.selectedCard = null;
        this.computerCard = null;

        this.state = 'not_started'; // 'not_started', 'waiting_for_user', 'card_selected', 'revealed', 'game_over'

        this.timer = null;
        this.timeLeft = 10;

        this.ui = {
            userHand: document.getElementById('user-hand'),
            computerHand: document.getElementById('computer-hand'),
            userSlot: document.getElementById('user-slot'),
            computerSlot: document.getElementById('computer-slot'),
            revealBtn: document.getElementById('reveal-btn'),
            resultMsg: document.getElementById('result-message'),
            userScore: document.getElementById('user-score'),
            computerScore: document.getElementById('computer-score'),
            timerText: document.getElementById('timer-text'),
            timerCircle: document.getElementById('timer-circle'),
            roundDisplay: document.getElementById('current-round'),
            modal: document.getElementById('modal-overlay'),
            modalTitle: document.getElementById('modal-title'),
            modalScore: document.getElementById('modal-score'),
            modalWinner: document.getElementById('modal-winner'),
            restartBtn: document.getElementById('restart-btn'),
            startOverlay: document.getElementById('start-overlay'),
            startBtn: document.getElementById('start-btn'),
            rulesBtn: document.getElementById('rules-btn'),
            backBtn: document.getElementById('back-btn'),
            instructionsOverlay: document.getElementById('instructions-overlay')
        };

        // Timer circle setup
        const radius = this.ui.timerCircle.r.baseVal.value;
        this.circumference = radius * 2 * Math.PI;
        this.ui.timerCircle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
        this.ui.timerCircle.style.strokeDashoffset = this.circumference;

        this.initEventListeners();
        this.renderHands();
    }

    initEventListeners() {
        this.ui.revealBtn.addEventListener('click', () => this.revealCards());
        this.ui.restartBtn.addEventListener('click', () => location.reload());
        this.ui.startBtn.addEventListener('click', () => this.startGame());
        this.ui.rulesBtn.addEventListener('click', () => this.ui.instructionsOverlay.classList.remove('hidden'));
        this.ui.backBtn.addEventListener('click', () => this.ui.instructionsOverlay.classList.add('hidden'));
    }

    startGame() {
        this.ui.startOverlay.classList.add('hidden');
        this.state = 'waiting_for_user';
        this.userScore = 0;
        this.computerScore = 0;
        this.currentRound = 1;
        this.ui.userScore.textContent = 0;
        this.ui.computerScore.textContent = 0;
        this.ui.roundDisplay.textContent = 1;
        this.startTimer();
    }

    startTimer() {
        if (this.state !== 'waiting_for_user') return;

        this.timeLeft = 10;
        this.updateTimerUI();

        clearInterval(this.timer);
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerUI();

            if (this.timeLeft <= 0) {
                clearInterval(this.timer);
                this.autoSelectCard();
            }
        }, 1000);
    }

    updateTimerUI() {
        this.ui.timerText.textContent = this.timeLeft;
        const offset = this.circumference - (this.timeLeft / 10) * this.circumference;
        this.ui.timerCircle.style.strokeDashoffset = offset;

        if (this.timeLeft <= 3) {
            this.ui.timerCircle.style.stroke = '#ff0055';
        } else {
            this.ui.timerCircle.style.stroke = '#ffcc00';
        }
    }

    autoSelectCard() {
        const availableCards = this.userHand.filter(c => !c.played);
        if (availableCards.length > 0) {
            const randomCard = availableCards[Math.floor(Math.random() * availableCards.length)];
            this.selectedCard = randomCard;
            this.confirmUserCard();
        }
    }

    renderHands() {
        // Render User Hand
        this.ui.userHand.innerHTML = '';
        this.userHand.forEach(card => {
            if (card.played) return;

            const cardEl = document.createElement('div');
            cardEl.className = `card ${card.isJoker ? 'joker' : ''} ${card.isLeica ? 'leica' : ''}`;
            cardEl.dataset.id = card.id;

            if (this.selectedCard && this.selectedCard.id === card.id) {
                cardEl.classList.add('selected');
            }

            cardEl.innerHTML = `
                <img src="${card.imagePath}" alt="${card.getDisplayName()}" class="card-img">
            `;

            cardEl.addEventListener('click', () => this.handleCardClick(card.id));
            this.ui.userHand.appendChild(cardEl);
        });

        // Render Computer Hand (Backs only)
        this.ui.computerHand.innerHTML = '';
        this.computerHand.forEach(card => {
            if (card.played) return;

            const cardEl = document.createElement('div');
            cardEl.className = 'card';
            cardEl.innerHTML = '<img src="images/card_back.svg" class="card-back-img">';
            this.ui.computerHand.appendChild(cardEl);
        });
    }

    handleCardClick(cardId) {
        if (this.state !== 'waiting_for_user') return;

        if (this.selectedCard && this.selectedCard.id === cardId) {
            this.confirmUserCard();
        } else {
            this.selectedCard = this.userHand.find(c => c.id === cardId);
            this.renderHands();
        }
    }

    confirmUserCard() {
        if (!this.selectedCard) return;

        clearInterval(this.timer);
        this.state = 'card_selected';

        this.selectedCard.played = true;
        this.renderHands();
        this.renderSlot(this.ui.userSlot, this.selectedCard, true);

        this.computerSelectCard();
    }

    computerSelectCard() {
        const availableCards = this.computerHand.filter(c => !c.played);
        if (availableCards.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableCards.length);
            this.computerCard = availableCards[randomIndex];
            this.computerCard.played = true;

            this.renderHands();
            this.renderSlot(this.ui.computerSlot, this.computerCard, false);

            this.ui.revealBtn.classList.remove('hidden');
        }
    }

    renderSlot(slot, card, faceUp) {
        slot.innerHTML = '';
        const cardEl = document.createElement('div');
        cardEl.className = `card ${card.isJoker ? 'joker' : ''} ${card.isLeica ? 'leica' : ''}`;

        // Force card element to fill slot
        cardEl.style.width = '100%';
        cardEl.style.height = '100%';
        cardEl.style.display = 'flex';
        cardEl.style.justifyContent = 'center';
        cardEl.style.alignItems = 'center';

        let imgHTML = '';
        if (faceUp) {
            imgHTML = `<img src="${card.imagePath}" alt="${card.getDisplayName()}" class="card-img" style="width: 100%; height: 100%; object-fit: fill;">`;
        } else {
            // Use the stretched version of the card back for the slot to ensure it fills the area
            // Explicitly set to .card-slot dimensions (140px x 196px) as requested
            imgHTML = '<img src="images/card_back_stretch.svg" class="card-back-img" style="width: 140px; height: 196px; object-fit: fill;">';
        }

        cardEl.innerHTML = imgHTML;
        slot.appendChild(cardEl);
    }

    revealCards() {
        this.state = 'revealed';
        this.ui.revealBtn.classList.add('hidden');

        this.renderSlot(this.ui.computerSlot, this.computerCard, true);

        const result = this.calculateResult(this.selectedCard, this.computerCard);
        this.processResult(result);
    }

    calculateResult(user, computer) {
        if (user.isJoker) {
            if (computer.level === 6 && computer.mass === 'c') return 'win';
            return 'lose';
        }
        if (computer.isJoker) {
            if (user.level === 6 && user.mass === 'c') return 'lose';
            return 'win';
        }

        if (user.isLeica) {
            if (computer.hasN) return 'lose';
            return 'win';
        }
        if (computer.isLeica) {
            if (user.hasN) return 'win';
            return 'lose';
        }

        if (user.level > computer.level) return 'win';
        if (user.level < computer.level) return 'lose';

        const massVal = { 'a': 1, 'b': 2, 'c': 3 };
        const uMass = massVal[user.mass] || 0;
        const cMass = massVal[computer.mass] || 0;

        if (uMass > cMass) return 'win';
        if (uMass < cMass) return 'lose';

        return 'draw';
    }

    processResult(result) {
        let msg = "";
        let msgClass = "";

        if (result === 'win') {
            this.userScore += 3;
            this.computerScore -= 2;
            msg = "승리!";
            msgClass = "win-text";
        } else if (result === 'lose') {
            this.userScore -= 2;
            this.computerScore += 3;
            msg = "패배";
            msgClass = "lose-text";
        } else {
            this.userScore += 1;
            this.computerScore += 1;
            msg = "무승부";
            msgClass = "draw-text";
        }

        this.ui.userScore.textContent = this.userScore;
        this.ui.computerScore.textContent = this.computerScore;

        this.ui.resultMsg.textContent = msg;
        this.ui.resultMsg.className = msgClass;
        this.ui.resultMsg.classList.remove('hidden');

        setTimeout(() => this.nextRound(), 2000);
    }

    nextRound() {
        this.ui.resultMsg.classList.add('hidden');
        this.ui.userSlot.innerHTML = '';
        this.ui.computerSlot.innerHTML = '';
        this.selectedCard = null;
        this.computerCard = null;

        if (this.currentRound >= this.maxRounds) {
            this.endGame();
        } else {
            this.currentRound++;
            this.ui.roundDisplay.textContent = this.currentRound;
            this.state = 'waiting_for_user';
            this.startTimer();
        }
    }

    endGame() {
        this.state = 'game_over';
        this.ui.modal.classList.remove('hidden');
        this.ui.modalScore.textContent = `최종 점수: 나 ${this.userScore} - ${this.computerScore} 컴퓨터`;

        if (this.userScore > this.computerScore) {
            this.ui.modalTitle.textContent = "승리!";
            this.ui.modalTitle.style.color = "#00d2ff";
            this.ui.modalWinner.textContent = "우주의 지배자가 되셨습니다!";
        } else if (this.userScore < this.computerScore) {
            this.ui.modalTitle.textContent = "패배";
            this.ui.modalTitle.style.color = "#ff0055";
            this.ui.modalWinner.textContent = "컴퓨터에게 패배했습니다.";
        } else {
            this.ui.modalTitle.textContent = "무승부";
            this.ui.modalTitle.style.color = "#ffffff";
            this.ui.modalWinner.textContent = "막상막하의 대결이었습니다.";
        }
    }
}

window.onload = () => {
    new Game();
};
