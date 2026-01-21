import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaction } from '../../shared/models/transaction.model';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private baseUrl = 'http://localhost:3000/transactions';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.baseUrl);
  }
  add(transaction: Transaction): Observable<Transaction> {
  return this.http.post<Transaction>(this.baseUrl, transaction);
}
delete(id: number) {
  return this.http.delete(`${this.baseUrl}/${id}`);
}
update(transaction: Transaction) {
  return this.http.put(
    `${this.baseUrl}/${transaction.id}`,
    transaction
  );
}

}
