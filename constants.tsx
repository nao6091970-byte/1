
import React from 'react';
import { 
  LayoutDashboard, 
  Camera, 
  ListOrdered, 
  PieChart, 
  ArrowLeftRight, 
  Lightbulb, 
  Utensils, 
  Settings 
} from 'lucide-react';

export const CATEGORIES: { label: string; value: any; color: string }[] = [
  { label: '食費', value: 'Food', color: 'bg-green-500' },
  { label: '外食', value: 'Dining', color: 'bg-orange-500' },
  { label: '交通', value: 'Transport', color: 'bg-blue-500' },
  { label: '雑貨', value: 'Household', color: 'bg-pink-400' },
  { label: '薬・医療', value: 'Medical', color: 'bg-red-400' },
  { label: '消耗品', value: 'Consumables', color: 'bg-teal-500' },
  { label: '光熱費', value: 'Utilities', color: 'bg-yellow-500' },
  { label: 'エンタメ', value: 'Entertainment', color: 'bg-purple-500' },
  { label: '健康', value: 'Health', color: 'bg-red-600' },
  { label: '収入', value: 'Income', color: 'bg-indigo-500' },
  { label: 'その他', value: 'Other', color: 'bg-gray-500' },
];

export const TABS = [
  { id: 'dashboard', label: 'ホーム', icon: <LayoutDashboard size={20} /> },
  { id: 'import', label: 'レシート', icon: <Camera size={20} /> },
  { id: 'list', label: '履歴', icon: <ListOrdered size={20} /> },
  { id: 'report', label: 'レポート', icon: <PieChart size={20} /> },
  { id: 'compare', label: '比較', icon: <ArrowLeftRight size={20} /> },
  { id: 'savings', label: '節約案', icon: <Lightbulb size={20} /> },
  { id: 'meals', label: '献立', icon: <Utensils size={20} /> },
  { id: 'settings', label: '設定', icon: <Settings size={20} /> },
];
