'use strict';

// BANKIST APP

// Data
const account1 = {
  owner: 'Jonas Schmedtmann',
  movements: [200, 455.23, -306.5, 25000, -642.21, -133.9, 79.97, 1300],
  interestRate: 1.2, // %
  pin: 1111,

  movementsDates: [
    '2025-08-07T12:00:00.000Z', // One day ago
    '2025-08-05T12:00:00.000Z', // Three days ago
    '2025-08-01T12:00:00.000Z', // A week ago
    '2025-07-25T12:00:00.000Z', // A month ago
    '2025-07-15T12:00:00.000Z', // A month ago
    '2025-07-01T12:00:00.000Z', // A month ago
    '2024-08-08T12:00:00.000Z', // A year ago
    '2025-07-28T12:00:00.000Z', // A month ago
  ],
  currency: 'EUR',
  locale: 'pt-PT',
};

const account2 = {
  owner: 'Jessica Davis',
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,

  movementsDates: [
    '2025-08-06T12:00:00.000Z', // Two days ago
    '2025-08-03T12:00:00.000Z', // Five days ago
    '2025-08-01T12:00:00.000Z', // A week ago
    '2025-07-20T12:00:00.000Z', // A month ago
    '2025-07-10T12:00:00.000Z', // A month ago
    '2025-07-05T12:00:00.000Z', // A month ago
    '2024-08-08T12:00:00.000Z', // A year ago
    '2025-07-25T12:00:00.000Z', // A month ago
  ],
  currency: 'USD',
  locale: 'en-US',
};

const accounts = [account1, account2];
// Elements
const labelWelcome = document.querySelector('.welcome');
const labelDate = document.querySelector('.date');
const labelBalance = document.querySelector('.balance__value');
const labelSumIn = document.querySelector('.summary__value--in');
const labelSumOut = document.querySelector('.summary__value--out');
const labelSumInterest = document.querySelector('.summary__value--interest');
const labelTimer = document.querySelector('.timer');

const containerApp = document.querySelector('.app');
const containerMovements = document.querySelector('.movements');

const btnLogin = document.querySelector('.login__btn');
const btnTransfer = document.querySelector('.form__btn--transfer');
const btnLoan = document.querySelector('.form__btn--loan');
const btnClose = document.querySelector('.form__btn--close');
const btnSort = document.querySelector('.btn--sort');

const inputLoginUsername = document.querySelector('.login__input--user');
const inputLoginPin = document.querySelector('.login__input--pin');
const inputTransferTo = document.querySelector('.form__input--to');
const inputTransferAmount = document.querySelector('.form__input--amount');
const inputLoanAmount = document.querySelector('.form__input--loan-amount');
const inputCloseUsername = document.querySelector('.form__input--user');
const inputClosePin = document.querySelector('.form__input--pin');

// Functions

const formantCurrency = function (value, locale, currency) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(value);
};
const displayMovements = function (acc, sort = false) {
  containerMovements.innerHTML = '';

  // Helper function to calculate days passed
  const calcDaysPassed = (date1, date2) =>
    Math.round(Math.abs(date2 - date1) / (1000 * 60 * 60 * 24));

  const combinedMovements = acc.movements.map((mov, i) => ({
    movement: mov,
    date: new Date(acc.movementsDates[i]),
  }));

  const sortedCombined = sort
    ? combinedMovements.slice().sort((a, b) => a.movement - b.movement)
    : combinedMovements;

  sortedCombined.forEach(function (mov, i) {
    const type = mov.movement > 0 ? 'deposit' : 'withdrawal';
    const now = new Date();
    const daysPassed = calcDaysPassed(now, mov.date);

    let displayDate;
    if (daysPassed === 0) {
      displayDate = 'Today';
    } else if (daysPassed === 1) {
      // Check if it's in the past or future
      if (mov.date < now) {
        displayDate = 'Yesterday';
      } else {
        displayDate = 'Tomorrow';
      }
    } else if (daysPassed <= 7) {
      if (mov.date < now) {
        displayDate = `${daysPassed} days ago`;
      } else {
        displayDate = `${daysPassed} days from now`;
      }
    } else {
      // Use Intl.DateTimeFormat for robust, locale-aware date formatting
      const options = {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      };
      displayDate = new Intl.DateTimeFormat(acc.locale, options).format(
        mov.date
      );
    }
    const formattedValue = formantCurrency(
      mov.movement,
      acc.locale,
      acc.currency
    );
    const html = `
      <div class="movements__row">
        <div class="movements__type movements__type--${type}">${
      i + 1
    } ${type}</div>
        <div class="movements__date">${displayDate}</div>
        <div class="movements__value">${formattedValue}</div>
      </div>
    `;
    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};

const createUserNames = function (accs) {
  accs.forEach(function (acc) {
    acc.userName = acc.owner
      .toLowerCase()
      .split(' ')
      .map(name => name[0])
      .join('');
  });
};

const calcDisplayBalance = function (acc) {
  acc.balance = acc.movements.reduce(function (sum, mov) {
    return sum + mov;
  }, 0);
  labelBalance.textContent = ` ${formantCurrency(
    acc.balance,
    acc.locale,
    acc.currency
  )}`;
};

function updateUI(loggedInAccount) {
  calcDisplayBalance(loggedInAccount);
  displayMovements(loggedInAccount);
  calcDisplaySums(loggedInAccount);
}
const calcDisplaySums = function (acc) {
  //Calculating and displaying deposits
  const incoms = acc.movements
    .filter(mov => mov > 0)
    .reduce((sum, mov) => sum + mov);
  labelSumIn.textContent = ` ${formantCurrency(
    incoms,
    acc.locale,
    acc.currency
  )}`;
  //Calculating and displaying withdrawls
  const outgoings = acc.movements
    .filter(mov => mov < 0)
    .reduce((sum, mov) => sum + mov, 0);
  labelSumOut.textContent = ` ${formantCurrency(
    outgoings,
    acc.locale,
    acc.currency
  )}`;
  //Calculating and displaying interests
  const interests = acc.movements
    .filter(mov => mov > 0)
    .map(deposit => (deposit * acc.interestRate) / 100)
    .filter(int => int >= 1)
    .reduce((sum, int) => sum + int);
  labelSumInterest.textContent = ` ${formantCurrency(
    interests,
    acc.locale,
    acc.currency
  )}`;
};

//Login Functionality
let loggedInAccount, timer;
btnLogin.addEventListener('click', function (e) {
  e.preventDefault();
  if (timer) clearInterval(timer);
  timer = startTimer();
  inputClosePin.value = '';
  inputCloseUsername.value = '';
  loggedInAccount = accounts.find(
    acc => acc.userName == inputLoginUsername.value
  );

  if (loggedInAccount?.pin == Number(inputLoginPin.value)) {
    //Showing the welcome message and the name of the user
    containerApp.style.opacity = 1;
    labelWelcome.textContent = `Welcome back, ${
      loggedInAccount.owner.split(' ')[0]
    }`;
    //Reset inputs after login
    inputLoginUsername.value = inputLoginPin.value = '';
    inputLoginUsername.blur();
    inputLoginPin.blur();

    // Get the current date and time
    const today = new Date();

    // Create a new Intl.DateTimeFormat object with the user's locale.
    // By not providing a locale, it uses the default locale of the user's browser.
    // The options object specifies what parts of the date and time to display.
    const options = {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true, // or false for 24-hour format
    };

    // Format the date using the user's locale and the specified options
    const formattedDate = new Intl.DateTimeFormat(
      loggedInAccount.locale,
      options
    ).format(today);

    // Display the formatted date
    labelDate.textContent = formattedDate;

    //Display movments,sums and totals
    updateUI(loggedInAccount);
  } else {
    showAlert('Wrong Username OR Pin');
  }
});

//Transfr Money functionality
btnTransfer.addEventListener('click', function (e) {
  e.preventDefault();
  let reciverAcc = accounts.find(acc => acc.userName == inputTransferTo.value);
  const amount = Number(inputTransferAmount.value);
  inputTransferAmount.value = inputTransferTo.value = '';
  if (
    amount > 0 &&
    amount <= loggedInAccount.balance &&
    reciverAcc?.userName !== loggedInAccount.userName
  ) {
    reciverAcc.movements.push(amount);
    reciverAcc.movementsDates.push(new Date());
    loggedInAccount.movements.push(-amount);
    loggedInAccount.movementsDates.push(new Date());
    updateUI(loggedInAccount);
    clearInterval(timer);
    timer = startTimer();
  } else {
    showAlert('Transaction faild !');
  }
});

//Close account functionality
btnClose.addEventListener('click', function (e) {
  e.preventDefault();
  if (
    inputCloseUsername.value === loggedInAccount.userName &&
    Number(inputClosePin.value) === loggedInAccount.pin
  ) {
    accounts.splice(
      accounts.findIndex(acc => acc.userName === inputCloseUsername.value),
      1
    );
    inputClosePin.value = inputCloseUsername.value = '';
    containerApp.style.opacity = 0;
  } else {
    showAlert('Can not remove account that is not yours');
  }
});

//Request Loan functionality
btnLoan.addEventListener('click', function (e) {
  e.preventDefault();
  const amount = Math.floor(inputLoanAmount.value);
  if (amount > 0 && loggedInAccount.movements.some(mov => mov > amount * 0.1)) {
    setTimeout(() => {
      loggedInAccount.movements.push(amount);
      loggedInAccount.movementsDates.push(new Date());
      updateUI(loggedInAccount);
    }, 2500);
    clearInterval(timer);
    timer = startTimer();
  } else {
    showAlert('Can not loan more than 10 percent of your biggest deposit');
  }
  inputLoanAmount.value = '';
});

//sort movements functionality
let sorted = false;
btnSort.addEventListener('click', function (e) {
  e.preventDefault();
  sorted = !sorted;
  displayMovements(loggedInAccount, sorted);
});

//show alret message
const alertContainer = document.querySelector('.alert-container');
function showAlert(message, type = 'error') {
  const alert = document.createElement('div');
  alert.className = `alert ${type === 'success' ? 'success' : ''}`;
  alert.textContent = message;
  alertContainer.appendChild(alert);

  setTimeout(() => {
    alert.remove();
  }, 2000);
}

//Init Program
createUserNames(accounts);

const startTimer = function () {
  let totalSeconds = 30; // 10 minutes * 60 seconds
  const tick = function () {
    if (totalSeconds <= 0) {
      labelWelcome.textContent = 'Log in to get started';
      containerApp.style.opacity = 0;
      clearInterval(countdown); // Stop the timer
      return;
    }

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    // Pad the numbers with a leading zero if they are less than 10
    totalSeconds--;
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');
    labelTimer.textContent = `${formattedMinutes}:${formattedSeconds}`;
  };
  tick();
  const countdown = setInterval(tick, 1000);
  return countdown;
};
