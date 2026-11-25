import { useState } from 'react';
import { VariableCost } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trash2, Edit2, Save, X, Package } from 'lucide-react';

interface VariableCostsProps {
  variableCosts: VariableCost[];
  setVariableCosts: (costs: VariableCost[] | ((prev: VariableCost[]) => VariableCost[])) => void;
}

const UNITS = ['unidade', 'ml', 'gramas', 'caixa', 'pacote', 'ampola', 'seringa', 'par', 'metro'];
const EMPTY_FORM = { name: '', unit: 'unidade', costPerUnit: 0, description: '' };

export default function VariableCosts({ variableCosts, setVariableCosts }: VariableCostsProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = () => {
    if (!form.name || form.costPerUnit <= 0) return;

    if (editingId) {
      setVariableCosts((prev: VariableCost[]) =>
        prev.map(c => (c.id === editingId ? { ...c, ...form } : c))
      );
      setEditingId(null);
    } else {
      setVariableCosts((prev: VariableCost[]) => [...prev, { id: uuidv4(), ...form }]);
    }
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  const handleEdit = (cost: VariableCost) => {
    setForm({ name: cost.name, unit: cost.unit, costPerUnit: cost.costPerUnit, description: cost.description });
    setEditingId(cost.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setVariableCosts((prev: VariableCost[]) => prev.filter(c => c.id !== id));
  };

  const handleCancel = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const formatCurrency = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const filteredCosts = variableCosts.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Custos Variáveis</h2>
          <p className="text-gray-500 mt-1">Materiais e insumos utilizados nos procedimentos</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditingId(null); setForm(EMPTY_FORM); }}
          className="flex items-center gap-2 bg-cyan-600 text-white px-5 py-2.5 rounded-xl hover:bg-cyan-700 transition-colors shadow-sm font-medium text-sm"
        >
          <Plus size={18} />
          Novo Insumo
        </button>
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <Package size={24} />
          <span className="font-medium text-lg">Insumos Cadastrados</span>
        </div>
        <p className="text-4xl font-bold mt-2">{variableCosts.length}</p>
        <p className="text-cyan-100 text-sm mt-1">materiais e insumos disponíveis para vincular aos procedimentos</p>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">
            {editingId ? 'Editar Insumo' : 'Novo Insumo'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Material</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Resina composta"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unidade de Medida</label>
              <select
                value={form.unit}
                onChange={e => setForm({ ...form, unit: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              >
                {UNITS.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Custo por Unidade (R$)</label>
              <input
                type="number"
                value={form.costPerUnit || ''}
                onChange={e => setForm({ ...form, costPerUnit: parseFloat(e.target.value) || 0 })}
                placeholder="0,00"
                step="0.01"
                min="0"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Observações (opcional)"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-cyan-600 text-white px-5 py-2.5 rounded-xl hover:bg-cyan-700 transition-colors font-medium text-sm"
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

      {/* Search */}
      {variableCosts.length > 0 && (
        <div>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="🔍 Buscar insumo..."
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
          />
        </div>
      )}

      {/* List */}
      {filteredCosts.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">
            {searchTerm ? 'Nenhum insumo encontrado' : 'Nenhum insumo cadastrado'}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            {searchTerm ? 'Tente outro termo de busca' : 'Adicione os materiais e insumos utilizados nos procedimentos'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Material</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Unidade</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Custo/Unidade</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredCosts.map(cost => (
                  <tr key={cost.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-800">{cost.name}</p>
                      {cost.description && (
                        <p className="text-sm text-gray-500">{cost.description}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-cyan-50 text-cyan-700 rounded-lg text-xs font-medium">
                        {cost.unit}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-gray-800">
                      {formatCurrency(cost.costPerUnit)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1 justify-end">
                        <button
                          onClick={() => handleEdit(cost)}
                          className="p-2 text-gray-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-colors"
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
