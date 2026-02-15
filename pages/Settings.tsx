
import React, { useRef } from 'react';
import { User, Bell, Shield, Database, Trash2, Smartphone, Download, Upload, FileJson } from 'lucide-react';
import { exportData, importData } from '../services/db';

const Settings: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const clearData = () => {
    if (confirm('すべてのデータを消去しますか？この操作は取り消せません。')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const handleExport = () => {
    exportData();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (confirm('ファイルを読み込みますか？現在のデータは上書きされます。')) {
          const success = importData(content);
          if (success) {
            alert('データの復元が完了しました。アプリを再読み込みします。');
            window.location.reload();
          } else {
            alert('ファイルの形式が正しくありません。');
          }
        }
      };
      reader.readAsText(file);
    }
    // 同じファイルを再度選択できるようにリセット
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl shadow-sm">
        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center text-slate-500">
          <User size={32} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">ゲストユーザー</h2>
          <p className="text-sm text-slate-500">無料プラン利用中</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm divide-y divide-slate-50">
        <button className="w-full px-6 py-4 flex items-center justify-between active:bg-slate-50 transition-colors">
          <div className="flex items-center gap-3 text-slate-700">
            <Bell size={20} className="text-slate-400" />
            <span className="font-medium">通知設定</span>
          </div>
          <div className="w-10 h-6 bg-indigo-600 rounded-full relative">
            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
          </div>
        </button>
        <button className="w-full px-6 py-4 flex items-center justify-between active:bg-slate-50 transition-colors">
          <div className="flex items-center gap-3 text-slate-700">
            <Shield size={20} className="text-slate-400" />
            <span className="font-medium">プライバシー</span>
          </div>
        </button>
        <button className="w-full px-6 py-4 flex items-center justify-between active:bg-slate-50 transition-colors">
          <div className="flex items-center gap-3 text-slate-700">
            <Smartphone size={20} className="text-slate-400" />
            <span className="font-medium">PWAとしてインストール</span>
          </div>
        </button>
      </div>

      {/* バックアップと復元セクション */}
      <div className="bg-white rounded-3xl shadow-sm p-5 space-y-4">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2">
          <Database size={14} />
          バックアップと復元
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleExport}
            className="flex flex-col items-center justify-center p-4 bg-indigo-50 text-indigo-700 rounded-2xl hover:bg-indigo-100 transition-colors border border-indigo-100 group"
          >
            <Download size={24} className="mb-2 group-active:translate-y-1 transition-transform" />
            <span className="text-xs font-bold">データを保存</span>
            <span className="text-[10px] text-indigo-400 font-normal">JSONで出力</span>
          </button>
          
          <button
            onClick={handleImportClick}
            className="flex flex-col items-center justify-center p-4 bg-emerald-50 text-emerald-700 rounded-2xl hover:bg-emerald-100 transition-colors border border-emerald-100 group"
          >
            <Upload size={24} className="mb-2 group-active:-translate-y-1 transition-transform" />
            <span className="text-xs font-bold">データを取り込む</span>
            <span className="text-[10px] text-emerald-400 font-normal">ファイルを読み込む</span>
          </button>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".json" 
          onChange={handleFileChange} 
        />
        <p className="text-[10px] text-slate-400 text-center px-4 italic">
          ※ 修正や機種変更の前に「データを保存」して、バックアップを取っておくことをお勧めします。
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm p-4">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">危険な操作</h4>
        <button
          onClick={clearData}
          className="w-full px-4 py-3 bg-red-50 text-red-600 rounded-2xl font-bold flex items-center justify-center gap-2 active:bg-red-100 transition-colors"
        >
          <Trash2 size={18} />
          データをすべて削除
        </button>
      </div>

      <div className="text-center text-[10px] text-slate-400 py-4">
        Smart-Kakeibo v1.1.0<br />
        Powered by Gemini AI
      </div>
    </div>
  );
};

export default Settings;
