import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { TransactionService } from '../../core/services/transaction.service';
import { Transaction } from '../../shared/models/transaction.model';

@Component({
  selector: 'app-add-transaction',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './add-transaction.html',
  styleUrls: ['./add-transaction.css']
})
export class AddTransaction {

  // default value avoids null / validation issues
  type: 'income' | 'expense' = 'income';
  propertyId: number | null = null;
  amount: number | null = null;
  date = '';
  category = '';

  constructor(
    private transactionService: TransactionService,
    private router: Router
  ) {}

  save(): void {
    if (
      this.propertyId === null ||
      this.amount === null ||
      !this.date ||
      !this.category
    ) {
      alert('Please fill all fields');
      return;
    }

    const newTransaction: Transaction = {
      type: this.type,
      propertyId: this.propertyId,
      amount: this.amount,
      date: this.date,
      category: this.category
    };

    this.transactionService.add(newTransaction).subscribe({
      next: () => {
        alert('Transaction added successfully');
        this.router.navigate(['/']);
      },
      error: () => {
        alert('Failed to add transaction');
      }
    });
  }
}
