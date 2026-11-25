import { useState } from 'react';
import { FixedCost } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trash2, Edit2, Save, X, Receipt } from 'lucide-react';

interface FixedCostsProps {
  fixedCosts: FixedCost[];
  setFixedCosts: (costs: FixedCost[] | ((prev: FixedCost[]) => FixedCost[])) => void;
}

const CATEGORIES = [
  'Infraestrutura',
  'Pessoal',
  'Equipamentos',
  'Marketing',
  'Tecnologia',
  'Administrativo',
  'Outros',
];

const EMPTY_FORM = { name: '', category: 'Infraestrutura', value: 0, description: '' };

export default function FixedCosts({ fixedCosts, setFixedCosts }: FixedCostsProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const totalCost = fixedCosts.reduce((sum, c) => sum + c.value, 0);

  const handleSubmit = () => {
    if (!form.name || form.value <= 0) return;

    if (editingId) {
      setFixedCosts((prev: FixedCost[]) =>
        prev.map(c => (c.id === editingId ? { ...c, ...form } : c))
      );
      setEditingId(null);
    } else {
      setFixedCosts((prev: FixedCost[]) => [...prev, { id: uuidv4(), ...form }]);
    }
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  const handleEdit = (cost: FixedCost) => {
    setForm({ name: cost.name, category: cost.category, value: cost.value, description: cost.description });
    setEditingId(cost.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setFixedCosts((prev: FixedCost[]) => prev.filter(c => c.id !== id));
  };

  const handleCancel = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const formatCurrency = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const groupedCosts = fixedCosts.reduce((acc, cost) => {
    if (!acc[cost.category]) acc[cost.category] = [];
    acc[cost.category].push(cost);
    return acc;
  }, {} as Record<string, FixedCost[]>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Custos Fixos</h2>
          <p className="text-gray-500 mt-1">Despesas mensais do consultório</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditingId(null); setForm(EMPTY_FORM); }}
          className="flex items-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition-colors shadow-sm font-medium text-sm"
        >
          <Plus size={18} />
          Novo Custo Fixo
        </button>
      </div>

      {/* Total */}
      <div className="bg-gradient-to-r from-red-500 to-rose-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <Receipt size={24} />
          <span className="font-medium text-lg">Total de Custos Fixos Mensais</span>
        </div>
        <p className="text-4xl font-bold mt-2">{formatCurrency(totalCost)}</p>
        <p className="text-red-100 text-sm mt-1">{fixedCosts.length} itens cadastrados</p>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">
            {editingId ? 'Editar Custo Fixo' : 'Novo Custo Fixo'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Aluguel da clínica"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor Mensal (R$)</label>
              <input
                type="number"
                value={form.value || ''}
                onChange={e => setForm({ ...form, value: parseFloat(e.target.value) || 0 })}
                placeholder="0,00"
                step="0.01"
                min="0"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Observações (opcional)"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition-colors font-medium text-sm"
            >
              <Save size={16} />
              {editingId ? 'Salvar Alterações' : 'Adicionar'}
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 bg-gray-100 text-gray-600 px-5 py-2.5 rounded-xl hover:bg-gray-200 transition-colors font-medium text-sm"
            >
              <X size={16} />
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Cost List */}
      {Object.keys(groupedCosts).length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
          <Receipt size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">Nenhum custo fixo cadastrado</p>
          <p className="text-gray-400 text-sm mt-1">Adicione os custos mensais do seu consultório</p>
        </div>
      ) : (
        Object.entries(groupedCosts).map(([category, costs]) => (
          <div key={category} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
              <h4 className="font-semibold text-gray-700">{category}</h4>
              <span className="text-sm font-medium text-gray-500">
                {formatCurrency(costs.reduce((s, c) => s + c.value, 0))}
              </span>
            </div>
            <div className="divide-y divide-gray-50">
              {costs.map(cost => (
                <div key={cost.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800">{cost.name}</p>
                    {cost.description && (
                      <p className="text-sm text-gray-500 mt-0.5 truncate">{cost.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4 ml-4">
                    <span className="font-bold text-gray-800 whitespace-nowrap">{formatCurrency(cost.value)}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEdit(cost)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(cost.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
