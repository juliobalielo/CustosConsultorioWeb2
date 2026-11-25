import React from 'react';
import { TabType } from '../types';
import {
  LayoutDashboard,
  Receipt,
  Package,
  Stethoscope,
  Calculator,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const menuItems: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'fixed-costs', label: 'Custos Fixos', icon: <Receipt size={20} /> },
  { id: 'variable-costs', label: 'Custos Variáveis', icon: <Package size={20} /> },
  { id: 'procedures', label: 'Procedimentos', icon: <Stethoscope size={20} /> },
  { id: 'pricing', label: 'Precificação', icon: <Calculator size={20} /> },
];

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen }: SidebarProps) {
  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-teal-600 text-white p-2 rounded-lg shadow-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-gradient-to-b from-teal-800 to-teal-900 text-white transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } flex flex-col shadow-2xl`}
      >
        <div className="p-6 border-b border-teal-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Stethoscope size={22} className="text-teal-200" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">OdontoCost</h1>
              <p className="text-teal-300 text-xs">Gestão de Custos</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-white/15 text-white shadow-lg shadow-teal-900/30'
                  : 'text-teal-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-teal-700">
          <div className="bg-teal-700/50 rounded-xl p-4">
            <p className="text-xs text-teal-300">💡 Dica</p>
            <p className="text-xs text-teal-100 mt-1">
              Mantenha seus custos atualizados para uma precificação precisa.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
