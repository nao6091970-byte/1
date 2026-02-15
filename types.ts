
export type Category = 
  | 'Food' 
  | 'Dining' 
  | 'Transport' 
  | 'Utilities' 
  | 'Entertainment' 
  | 'Household' 
  | 'Medical' 
  | 'Consumables'
  | 'Health' 
  | 'Income'
  | 'Other';

export interface TransactionItem {
  id: string;
  name: string;
  amount: number;
  quantity: number;
  category?: Category;
}

export interface Transaction {
  id: string;
  date: string;
  merchant: string;
  category: Category;
  amount: number;
  items: TransactionItem[];
  receiptId?: string;
  isConfirmed: boolean;
  type: 'income' | 'expense';
  notes?: string;
}

export interface Receipt {
  id: string;
  imageUrl: string;
  processedAt: string;
  rawJson?: string;
}

export interface AIReport {
  id: string;
  month: string; // YYYY-MM
  tips: {
    title: string;
    evidence: string;
    action: string;
    estimatedSavings: number;
  }[];
  generatedAt: string;
}

export interface MealPlan {
  id: string;
  date: string; // Start date
  plans: {
    day: number;
    breakfast: string;
    lunch: string;
    dinner: string;
    usedIngredients: string[];
  }[];
}

export interface AppData {
  transactions: Transaction[];
  receipts: Receipt[];
  aiReports: AIReport[];
  mealPlans: MealPlan[];
}
