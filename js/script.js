let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let expenseChart = null;

const form = document.getElementById('transactionForm');
const listContainer = document.getElementById('transactionList');
const balanceEl = document.getElementById('totalBalance');
const ctx = document.getElementById('spendingChart').getContext('2d');
const themeToggle = document.getElementById('themeToggle');
const sortSelect = document.getElementById('sortSelect');

function init() {
  renderApp();
  setupEventListeners();
}

function setupEventListeners() {
  form.addEventListener('submit', addTransaction);
  themeToggle.addEventListener('click', toggleTheme);
  sortSelect.addEventListener('change', renderApp);
}

function addTransaction(e) {
  e.preventDefault();
  
  const nameInput = document.getElementById('itemName');
  const amountInput = document.getElementById('itemAmount');
  const categoryInput = document.getElementById('itemCategory');

  if (!nameInput.value.trim() || !amountInput.value || amountInput.value <= 0) {
    alert("Please enter valid details.");
    return;
  }

  const transaction = {
    id: Date.now(),
    name: nameInput.value.trim(),
    amount: parseFloat(amountInput.value),
    category: categoryInput.value
  };

  transactions.push(transaction);
  updateLocalStorage();

  form.reset();
  nameInput.focus();
  
  renderApp();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  updateLocalStorage();
  renderApp();
}

function renderApp() {
  renderTransactions();
  updateBalance();
  updateChart();
}

function renderTransactions() {
  listContainer.innerHTML = '';
  
  // Sort logic
  let displayList = [...transactions];
  if (sortSelect.value === 'highest') {
    displayList.sort((a, b) => b.amount - a.amount);
  } else {
    displayList.sort((a, b) => b.id - a.id); 
  }

  displayList.forEach(item => {
    const div = document.createElement('div');
    const isHighExpense = item.amount > 50;
    const amountColor = isHighExpense ? 'text-red-500 font-bold' : 'text-blue-500';

    div.className = 'flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded shadow-sm';
    div.innerHTML = `
      <div>
        <p class="font-medium">${item.name}</p>
        <p class="text-sm text-gray-500 dark:text-gray-400">${item.category}</p>
        <p class="${amountColor}">$${item.amount.toFixed(2)}</p>
      </div>
      <button onclick="deleteTransaction(${item.id})" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition">Delete</button>
    `;
    listContainer.appendChild(div);
  });
}

function updateBalance() {
  const total = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  balanceEl.innerText = `$${total.toFixed(2)}`;
}

function updateChart() {
  const categoryTotals = { Food: 0, Transport: 0, Fun: 0 };
  
  transactions.forEach(t => {
    if(categoryTotals[t.category] !== undefined) {
      categoryTotals[t.category] += t.amount;
    }
  });

  const data = [categoryTotals.Food, categoryTotals.Transport, categoryTotals.Fun];

  if (expenseChart) {
    expenseChart.data.datasets[0].data = data;
    expenseChart.update();
  } else {
    expenseChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Food', 'Transport', 'Fun'],
        datasets: [{
          data: data,
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b'], // Tailwind Emerald, Blue, Amber
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }
}

function updateLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function toggleTheme() {
  document.documentElement.classList.toggle('dark');
}

// Boot up
init();