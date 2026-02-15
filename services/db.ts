
import { AppData, Transaction, Receipt, AIReport, MealPlan } from '../types';

const STORAGE_KEY = 'smart_kakeibo_data';

const INITIAL_DATA: AppData = {
  transactions: [],
  receipts: [],
  aiReports: [],
  mealPlans: [],
};

export const getDB = (): AppData => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : INITIAL_DATA;
};

export const saveDB = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const addTransaction = (transaction: Transaction) => {
  const db = getDB();
  db.transactions.unshift(transaction);
  saveDB(db);
};

export const updateTransaction = (id: string, updates: Partial<Transaction>) => {
  const db = getDB();
  db.transactions = db.transactions.map(t => t.id === id ? { ...t, ...updates } : t);
  saveDB(db);
};

export const deleteTransaction = (id: string) => {
  const db = getDB();
  db.transactions = db.transactions.filter(t => t.id !== id);
  saveDB(db);
};

// データの書き出し（エクスポート）用
export const exportData = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return;
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `smart_kakeibo_backup_${date}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

// データの読み込み（インポート）用
export const importData = (jsonString: string): boolean => {
  try {
    const parsed = JSON.parse(jsonString);
    // 最小限の構造チェック
    if (parsed && Array.isArray(parsed.transactions)) {
      localStorage.setItem(STORAGE_KEY, jsonString);
      return true;
    }
    return false;
  } catch (e) {
    console.error("Import failed", e);
    return false;
  }
};
