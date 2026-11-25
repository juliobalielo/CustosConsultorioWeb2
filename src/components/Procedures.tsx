import { useState } from 'react';
import { Procedure, VariableCost, ProcedureVariableCost } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trash2, Edit2, Save, X, Stethoscope, Minus } from 'lucide-react';

interface ProceduresProps {
  procedures: Procedure[];
  setProcedures: (procs: Procedure[] | ((prev: Procedure[]) => Procedure[])) => void;
  variableCosts: VariableCost[];
  totalFixedCosts: number;
}

const CATEGORIES = [
  'Clínica Geral',
  'Ortodontia',
  'Endodontia',
  'Periodontia',
  'Implantodontia',
  'Prótese Dentária',
  'Cirurgia',
  'Estética',
  'Odontopediatria',
  'Outros',
];

const EMPTY_FORM = {
  name: '',
  category: 'Clínica Geral',
  duration: 30,
  variableCosts: [] as ProcedureVariableCost[],
  desiredMargin: 30,
  description: '',
};

export default function Procedures({ procedures, setProcedures, variableCosts, totalFixedCosts }: ProceduresProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedCostId, setSelectedCostId] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const calculatePrice = (proc: typeof form) => {
    const totalVarCost = proc.variableCosts.reduce((sum, vc) => {
      const cost = variableCosts.find(v => v.id === vc.variableCostId);
      return sum + (cost ? cost.costPerUnit * vc.quantity : 0);
    }, 0);

    const fixedAllocation = procedures.length > 0
      ? totalFixedCosts / procedures.length
      : totalFixedCosts;

    const totalCost = totalVarCost + fixedAllocation;
    const suggestedPrice = totalCost / (1 - proc.desiredMargin / 100);

    return { totalVarCost, fixedAllocation, totalCost, suggestedPrice };
  };

  const addVariableCost = () => {
    if (!selectedCostId) return;
    const existing = form.variableCosts.find(vc => vc.variableCostId === selectedCostId);
    if (existing) {
      setForm({
        ...form,
        variableCosts: form.variableCosts.map(vc =>
          vc.variableCostId === selectedCostId
            ? { ...vc, quantity: vc.quantity + selectedQuantity }
            : vc
        ),
      });
    } else {
      setForm({
        ...form,
        variableCosts: [...form.variableCosts, { variableCostId: selectedCostId, quantity: selectedQuantity }],
      });
    }
    setSelectedCostId('');
    setSelectedQuantity(1);
  };

  const removeVariableCost = (costId: string) => {
    setForm({
      ...form,
      variableCosts: form.variableCosts.filter(vc => vc.variableCostId !== costId),
    });
  };

  const updateVariableCostQty = (costId: string, qty: number) => {
    setForm({
      ...form,
      variableCosts: form.variableCosts.map(vc =>
        vc.variableCostId === costId ? { ...vc, quantity: qty } : vc
      ),
    });
  };

  const handleSubmit = () => {
    if (!form.name) return;

    const { suggestedPrice } = calculatePrice(form);

    if (editingId) {
      setProcedures((prev: Procedure[]) =>
        prev.map(p => (p.id === editingId ? { ...p, ...form, suggestedPrice, finalPrice: suggestedPrice } : p))
      );
      setEditingId(null);
    } else {
      setProcedures((prev: Procedure[]) => [
        ...prev,
        { id: uuidv4(), ...form, suggestedPrice, finalPrice: suggestedPrice },
      ]);
    }
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  const handleEdit = (proc: Procedure) => {
    setForm({
      name: proc.name,
      category: proc.category,
      duration: proc.duration,
      variableCosts: proc.variableCosts,
      desiredMargin: proc.desiredMargin,
      description: proc.description,
    });
    setEditingId(proc.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setProcedures((prev: Procedure[]) => prev.filter(p => p.id !== id));
  };

  const handleCancel = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const formatCurrency = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const pricing = showForm ? calculatePrice(form) : null;

  const groupedProcedures = procedures.reduce((acc, proc) => {
    if (!acc[proc.category]) acc[proc.category] = [];
    acc[proc.category].push(proc);
    return acc;
  }, {} as Record<string, Procedure[]>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Procedimentos</h2>
          <p className="text-gray-500 mt-1">Serviços oferecidos pelo consultório</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditingId(null); setForm(EMPTY_FORM); }}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm font-medium text-sm"
        >
          <Plus size={18} />
          Novo Procedimento
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">
            {editingId ? 'Editar Procedimento' : 'Novo Procedimento'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Procedimento</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Restauração em resina"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duração (minutos)</label>
              <input
                type="number"
                value={form.duration || ''}
                onChange={e => setForm({ ...form, duration: parseInt(e.target.value) || 0 })}
                placeholder="30"
                min="1"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Margem Desejada (%)</label>
              <input
                type="number"
                value={form.desiredMargin || ''}
                onChange={e => setForm({ ...form, desiredMargin: parseFloat(e.target.value) || 0 })}
                placeholder="30"
                min="0"
                max="200"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Observações (opcional)"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          {/* Variable Costs Selection */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Materiais / Insumos Utilizados</label>
            {variableCosts.length === 0 ? (
              <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-xl">
                Nenhum insumo cadastrado. Cadastre insumos na seção "Custos Variáveis".
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[200px]">
                    <select
                      value={selectedCostId}
                      onChange={e => setSelectedCostId(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    >
                      <option value="">Selecione um material...</option>
                      {variableCosts.map(vc => (
                        <option key={vc.id} value={vc.id}>
                          {vc.name} ({formatCurrency(vc.costPerUnit)}/{vc.unit})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <input
                      type="number"
                      value={selectedQuantity}
                      onChange={e => setSelectedQuantity(parseFloat(e.target.value) || 1)}
                      min="0.1"
                      step="0.1"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                      placeholder="Qtd"
                    />
                  </div>
                  <button
                    onClick={addVariableCost}
                    disabled={!selectedCostId}
                    className="px-4 py-2.5 bg-indigo-100 text-indigo-700 rounded-xl hover:bg-indigo-200 transition-colors font-medium text-sm disabled:opacity-50"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                {/* Selected costs */}
                {form.variableCosts.length > 0 && (
                  <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                    {form.variableCosts.map(vc => {
                      const cost = variableCosts.find(v => v.id === vc.variableCostId);
                      if (!cost) return null;
                      return (
                        <div key={vc.variableCostId} className="flex items-center justify-between bg-white p-3 rounded-lg">
                          <div className="flex-1">
                            <span className="font-medium text-gray-700 text-sm">{cost.name}</span>
                            <span className="text-gray-500 text-xs ml-2">
                              {vc.quantity} {cost.unit} × {formatCurrency(cost.costPerUnit)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={vc.quantity}
                              onChange={e => updateVariableCostQty(vc.variableCostId, parseFloat(e.target.value) || 0)}
                              min="0.1"
                              step="0.1"
                              className="w-16 px-2 py-1 border border-gray-200 rounded-lg text-center text-sm"
                            />
                            <span className="text-sm font-bold text-gray-700 w-24 text-right">
                              {formatCurrency(cost.costPerUnit * vc.quantity)}
                            </span>
                            <button
                              onClick={() => removeVariableCost(vc.variableCostId)}
                              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Minus size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Price Preview */}
          {pricing && (
            <div className="mt-5 bg-indigo-50 rounded-xl p-4">
              <h4 className="font-semibold text-indigo-800 text-sm mb-2">💰 Estimativa de Preço</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-indigo-600 text-xs">Custo Variável</p>
                  <p className="font-bold text-indigo-900">{formatCurrency(pricing.totalVarCost)}</p>
                </div>
                <div>
                  <p className="text-indigo-600 text-xs">Rateio Fixo</p>
                  <p className="font-bold text-indigo-900">{formatCurrency(pricing.fixedAllocation)}</p>
                </div>
                <div>
                  <p className="text-indigo-600 text-xs">Custo Total</p>
                  <p className="font-bold text-indigo-900">{formatCurrency(pricing.totalCost)}</p>
                </div>
                <div>
                  <p className="text-indigo-600 text-xs">Preço Sugerido</p>
                  <p className="font-bold text-indigo-900">{formatCurrency(pricing.suggestedPrice)}</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-5">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors font-medium text-sm"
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

      {/* Procedures List */}
      {Object.keys(groupedProcedures).length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
          <Stethoscope size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">Nenhum procedimento cadastrado</p>
          <p className="text-gray-400 text-sm mt-1">Cadastre os serviços oferecidos pelo consultório</p>
        </div>
      ) : (
        Object.entries(groupedProcedures).map(([category, procs]) => (
          <div key={category} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
              <h4 className="font-semibold text-gray-700">{category}</h4>
              <span className="text-sm text-gray-500">{procs.length} procedimento(s)</span>
            </div>
            <div className="divide-y divide-gray-50">
              {procs.map(proc => (
                <div key={proc.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-gray-800">{proc.name}</p>
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-xs font-medium">
                          {proc.duration} min
                        </span>
                        <span className="px-2 py-0.5 bg-green-50 text-green-600 rounded-md text-xs font-medium">
                          Margem: {proc.desiredMargin}%
                        </span>
                      </div>
                      {proc.description && (
                        <p className="text-sm text-gray-500 mt-1">{proc.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {proc.variableCosts.map(vc => {
                          const cost = variableCosts.find(v => v.id === vc.variableCostId);
                          return cost ? (
                            <span key={vc.variableCostId} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                              {cost.name} ({vc.quantity} {cost.unit})
                            </span>
                          ) : null;
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 ml-4">
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Preço</p>
                        <p className="text-lg font-bold text-teal-600">{formatCurrency(proc.finalPrice)}</p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEdit(proc)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(proc.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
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
