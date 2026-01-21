import { Component, OnInit } from '@angular/core';
import { TransactionService } from '../core/services/transaction.service';
import { Transaction } from '../shared/models/transaction.model';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { Chart } from 'chart.js/auto';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})




export class Dashboard implements OnInit {

  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];

  totalIncome = 0;
  totalExpense = 0;
  netProfit = 0;

  earthyIncome = 0;
  earthyExpense = 0;
  earthyProfit = 0;

  millenniumIncome = 0;
  millenniumExpense = 0;
  millenniumProfit = 0;
selectedYear = 2026;          // or whatever year you want default
selectedMonth: number | null = null; // All months
chart: Chart | null = null;

  
constructor(
  private transactionService: TransactionService,
  private cdr: ChangeDetectorRef,
  private authService: AuthService
) {}



  ngOnInit(): void {
  this.transactionService.getAll().subscribe({
    next: (data) => {
      this.transactions = data;

      // compute derived state
      this.filterData();
      

      // 🔥 FORCE Angular to refresh the view ONCE
      this.cdr.detectChanges();
    },
    error: () => {
      alert('Failed to load transactions');
    }
  });
}


filterData(): void {
  this.filteredTransactions = [];

  for (const t of this.transactions) {
    const d = new Date(t.date);

    if (d.getFullYear() !== this.selectedYear) continue;
    if (this.selectedMonth !== null && d.getMonth() !== this.selectedMonth) continue;

    this.filteredTransactions.push(t);
  }

  this.calculateTotals();

  // 🔥 KEEP CHART IN SYNC
  this.renderChart();
}






  calculateTotals(): void {
    // reset all values
    this.totalIncome = 0;
    this.totalExpense = 0;

    this.earthyIncome = 0;
    this.earthyExpense = 0;

    this.millenniumIncome = 0;
    this.millenniumExpense = 0;

    for (const t of this.filteredTransactions) {

      // overall totals
      if (t.type === 'income') {
        this.totalIncome += t.amount;
      } else {
        this.totalExpense += t.amount;
      }

      // property-wise
      if (t.propertyId === 1) {
        if (t.type === 'income') {
          this.earthyIncome += t.amount;
        } else {
          this.earthyExpense += t.amount;
        }
      }

      if (t.propertyId === 2) {
        if (t.type === 'income') {
          this.millenniumIncome += t.amount;
        } else {
          this.millenniumExpense += t.amount;
        }
      }
    }

    this.netProfit = this.totalIncome - this.totalExpense;
    this.earthyProfit = this.earthyIncome - this.earthyExpense;
    this.millenniumProfit = this.millenniumIncome - this.millenniumExpense;
  }
deleteTransaction(id: number): void {
  if (!confirm('Are you sure you want to delete this transaction?')) {
    return;
  }

  this.transactionService.delete(id).subscribe({
    next: () => {
      // 1. Update source data
      this.transactions = this.transactions.filter(t => t.id !== id);

      // 2. Rebuild filtered data (THIS updates UI)
      this.filterData();
    },
    error: () => {
      alert('Delete failed');
    }
  });
}


onMonthChange(month: number | null): void {
  this.selectedMonth = month;

  // force refresh every time
  this.filterData();
}
renderChart(): void {
  setTimeout(() => {
    const canvas = document.getElementById(
      'incomeExpenseChart'
    ) as HTMLCanvasElement | null;

    if (!canvas) {
      console.warn('Canvas not found');
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.warn('2D context not available');
      return;
    }

    const incomeByMonth = new Array(12).fill(0);
    const expenseByMonth = new Array(12).fill(0);

    for (const t of this.transactions) {
      const d = new Date(t.date);
      if (d.getFullYear() !== this.selectedYear) continue;

      const m = d.getMonth();
      t.type === 'income'
        ? incomeByMonth[m] += t.amount
        : expenseByMonth[m] += t.amount;
    }

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [
          'Jan','Feb','Mar','Apr','May','Jun',
          'Jul','Aug','Sep','Oct','Nov','Dec'
        ],
        datasets: [
          {
            label: 'Income',
            data: incomeByMonth
          },
          {
            label: 'Expense',
            data: expenseByMonth
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  });
}

isDarkMode = false;

toggleDarkMode(): void {
  this.isDarkMode = !this.isDarkMode;
  document.body.classList.toggle('dark-mode', this.isDarkMode);
}
logout(): void {
  this.authService.logout();
  location.href = '/login';
}

isAdmin(): boolean {
  return this.authService.isAdmin();
}


}
