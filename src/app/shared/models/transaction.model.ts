export interface Transaction {
  id?: number; 
  type: 'income' | 'expense';
  propertyId: number;
  amount: number;
  date: string;
  category: string;
}
