
import React from 'react';
import { AppData, Transaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Dashboard: React.FC<{ db: AppData }> = ({ db }) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const currentTransactions = db.transactions.filter(t => t.date.startsWith(currentMonth));
  const income = currentTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = currentTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expense;

  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const m = d.toISOString().slice(0, 7);
    const trans = db.transactions.filter(t => t.date.startsWith(m));
    const exp = trans.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return { name: m.slice(5), expense: exp };
  });

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl">
        <p className="text-indigo-100 text-sm mb-1">今月の収支差</p>
        <h2 className="text-3xl font-bold mb-4">
          {balance >= 0 ? '+' : ''}{balance.toLocaleString()}円
        </h2>
        <div className="grid grid-cols-2 gap-4 border-t border-indigo-500 pt-4">
          <div>
            <p className="text-indigo-200 text-xs">収入合計</p>
            <p className="text-lg font-semibold">{income.toLocaleString()}円</p>
          </div>
          <div>
            <p className="text-indigo-200 text-xs">支出合計</p>
            <p className="text-lg font-semibold">{expense.toLocaleString()}円</p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">支出推移 (直近6ヶ月)</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last6Months}>
              <XAxis dataKey="name" fontSize={12} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} />
              <Bar dataKey="expense" radius={[4, 4, 0, 0]}>
                {last6Months.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 5 ? '#4f46e5' : '#cbd5e1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-700 flex justify-between">
          最近の取引
        </h3>
        {db.transactions.slice(0, 5).map(t => (
          <div key={t.id} className="bg-white p-3 rounded-xl flex items-center justify-between shadow-sm border border-slate-100">
            <div>
              <p className="font-medium text-slate-800">{t.merchant}</p>
              <p className="text-xs text-slate-500">{t.date} · {t.category}</p>
            </div>
            <p className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-slate-800'}`}>
              {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()}円
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
