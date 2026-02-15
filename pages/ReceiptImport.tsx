
import React, { useState, useRef } from 'react';
import { Camera, Check, AlertCircle, Loader2, Plus, Trash2, Tag } from 'lucide-react';
import { parseReceipt } from '../services/geminiService';
import { addTransaction } from '../services/db';
import { Transaction, TransactionItem, Category } from '../types';
import { CATEGORIES } from '../constants';

const ReceiptImport: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Partial<Transaction> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        processImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (base64: string) => {
    setLoading(true);
    try {
      const parsed = await parseReceipt(base64);
      setResult(parsed);
    } catch (error) {
      console.error(error);
      alert("解析に失敗しました。");
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (index: number, field: keyof TransactionItem, value: any) => {
    if (!result || !result.items) return;
    const newItems = [...result.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setResult({ ...result, items: newItems });
  };

  const removeItem = (index: number) => {
    if (!result || !result.items) return;
    const newItems = result.items.filter((_, i) => i !== index);
    setResult({ ...result, items: newItems });
  };

  // Explicitly type the new item to avoid 'string' vs 'Category' mismatch
  const addItem = () => {
    if (!result) return;
    const newItem: TransactionItem = { id: crypto.randomUUID(), name: '', amount: 0, quantity: 1, category: 'Other' };
    const newItems = [...(result.items || []), newItem];
    setResult({ ...result, items: newItems });
  };

  const saveToDB = () => {
    if (!result) return;
    
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      date: result.date || new Date().toISOString().slice(0, 10),
      merchant: result.merchant || '不明な店舗',
      category: (result.category as Category) || 'Other',
      amount: result.amount || 0,
      items: (result.items || []).map(item => ({
        ...item,
        id: item.id || crypto.randomUUID(),
        category: item.category || 'Other'
      })),
      isConfirmed: true,
      type: 'expense',
    };
    
    addTransaction(newTransaction);
    setImage(null);
    setResult(null);
    onComplete();
    alert("詳細データと各カテゴリを保存しました！");
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl shadow-sm border-2 border-dashed border-slate-200 flex flex-col items-center justify-center space-y-4">
        {!image ? (
          <>
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
              <Camera size={32} />
            </div>
            <div className="text-center">
              <p className="font-semibold text-slate-700">レシートを撮影・選択</p>
              <p className="text-xs text-slate-500 mt-1">AIが品目ごとのカテゴリも抽出します</p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2 bg-indigo-600 text-white rounded-full font-medium shadow-md active:scale-95 transition-transform"
            >
              ファイルを選択
            </button>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
              capture="environment"
            />
          </>
        ) : (
          <div className="w-full space-y-4">
            <div className="relative group">
              <img src={image} alt="Receipt" className="w-full h-32 object-cover rounded-xl border" />
              <button 
                onClick={() => setImage(null)}
                className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full text-xs"
              >
                変更
              </button>
            </div>
            
            {loading ? (
              <div className="flex flex-col items-center py-8">
                <Loader2 className="animate-spin text-indigo-600 mb-2" size={32} />
                <p className="text-sm text-slate-500">AIが内訳を詳しく解析中...</p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                {/* Basic Info */}
                <div className="bg-slate-50 p-4 rounded-xl space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex flex-col">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">店舗</label>
                      <input 
                        className="bg-white border rounded px-2 py-1" 
                        value={result.merchant} 
                        onChange={e => setResult({...result, merchant: e.target.value})} 
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">日付</label>
                      <input 
                        type="date"
                        className="bg-white border rounded px-2 py-1" 
                        value={result.date} 
                        onChange={e => setResult({...result, date: e.target.value})} 
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">全体カテゴリ</label>
                      <select 
                        className="bg-white border rounded px-2 py-1" 
                        value={result.category}
                        onChange={e => setResult({...result, category: e.target.value as any})}
                      >
                        {CATEGORIES.filter(c => c.value !== 'Income').map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">合計金額</label>
                      <input 
                        type="number"
                        className="bg-white border rounded px-2 py-1 font-bold" 
                        value={result.amount} 
                        onChange={e => setResult({...result, amount: Number(e.target.value)})} 
                      />
                    </div>
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-slate-500 uppercase">商品内訳 (個別カテゴリ設定可)</h4>
                    <button onClick={addItem} className="text-indigo-600 text-xs flex items-center gap-1">
                      <Plus size={14} /> 追加
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto space-y-3 pr-1 no-scrollbar">
                    {result.items?.map((item, idx) => (
                      <div key={idx} className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm space-y-2">
                        <div className="flex gap-2 items-center">
                          <input 
                            className="flex-1 text-sm border-none focus:ring-0 p-0 font-medium" 
                            placeholder="商品名"
                            value={item.name}
                            onChange={(e) => updateItem(idx, 'name', e.target.value)}
                          />
                          <div className="flex items-center gap-1 w-24">
                            <input 
                              type="number"
                              className="w-full text-sm text-right border-none focus:ring-0 p-0 font-bold text-slate-800"
                              value={item.amount}
                              onChange={(e) => updateItem(idx, 'amount', Number(e.target.value))}
                            />
                            <span className="text-[10px] text-slate-400">円</span>
                          </div>
                          <button onClick={() => removeItem(idx)} className="text-slate-300 hover:text-red-500 ml-1">
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Tag size={12} className="text-indigo-400" />
                          <select 
                            className="flex-1 bg-slate-50 border-none text-[10px] py-1 rounded-lg text-slate-600 focus:ring-1 focus:ring-indigo-200" 
                            value={item.category || 'Other'}
                            onChange={e => updateItem(idx, 'category', e.target.value as any)}
                          >
                            {CATEGORIES.filter(c => c.value !== 'Income').map(cat => (
                              <option key={cat.value} value={cat.value}>{cat.label}</option>
                            ))}
                          </select>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1">
                            数量: 
                            <input 
                              type="number" 
                              className="w-8 bg-transparent border-b border-slate-200 text-center text-slate-600"
                              value={item.quantity}
                              onChange={e => updateItem(idx, 'quantity', Number(e.target.value))}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    {(!result.items || result.items.length === 0) && (
                      <p className="text-center text-xs text-slate-400 py-4 italic">品目が抽出されませんでした</p>
                    )}
                  </div>
                </div>

                <button
                  onClick={saveToDB}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
                >
                  <Check size={20} /> 確定して保存
                </button>
              </div>
            ) : (
              <div className="text-center py-4 text-red-500">
                <AlertCircle className="mx-auto mb-2" />
                <p>解析結果を取得できませんでした。</p>
                <button onClick={() => setImage(null)} className="text-indigo-600 text-sm font-bold mt-2">別の画像を試す</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReceiptImport;
