import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { TransactionService } from '../../core/services/transaction.service';
import { Transaction } from '../../shared/models/transaction.model';

@Component({
  selector: 'app-edit-transaction',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './edit-transaction.html',
  styleUrls: ['./edit-transaction.css']
})
export class EditTransaction implements OnInit {

  id!: number;

  // form-bound fields
  type: 'income' | 'expense' = 'income';
  propertyId: number | null = null;
  amount: number | null = null;
  date = '';
  category = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private transactionService: TransactionService
  ) {}

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = Number(rawId);

    if (isNaN(this.id)) {
      alert('Invalid transaction ID');
      this.router.navigate(['/']);
      return;
    }

    this.transactionService.getAll().subscribe({
      next: (data) => {
        const tx = data.find(t => Number(t.id) === this.id);

        if (!tx) {
          alert('Transaction not found');
          this.router.navigate(['/']);
          return;
        }

        // populate form
        this.type = tx.type;
        this.propertyId = tx.propertyId;
        this.amount = tx.amount;
        this.date = tx.date;
        this.category = tx.category;
      },
      error: () => {
        alert('Failed to load transaction');
        this.router.navigate(['/']);
      }
    });
  }

  update(): void {
    if (
      this.propertyId === null ||
      this.amount === null ||
      !this.date ||
      !this.category
    ) {
      alert('Please fill all fields');
      return;
    }

    const updated: Transaction = {
      id: this.id,
      type: this.type,
      propertyId: this.propertyId,
      amount: this.amount,
      date: this.date,
      category: this.category
    };

    this.transactionService.update(updated).subscribe({
      next: () => {
        alert('Transaction updated successfully');
        this.router.navigate(['/']);
      },
      error: () => {
        alert('Update failed');
      }
    });
  }
}
