import { useState } from 'react';
import { FixedCost, VariableCost, Procedure, PricingResult } from '../types';
import { Calculator, TrendingUp, AlertCircle, DollarSign, ArrowRight } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface PricingCalculatorProps {
  fixedCosts: FixedCost[];
  variableCosts: VariableCost[];
  procedures: Procedure[];
}

export default function PricingCalculator({ fixedCosts, variableCosts, procedures }: PricingCalculatorProps) {
  const [selectedProcedureId, setSelectedProcedureId] = useState('');
  const [customMargin, setCustomMargin] = useState<number | null>(null);
  const [results, setResults] = useState<PricingResult[]>([]);

  const totalFixedCosts = fixedCosts.reduce((sum, c) => sum + c.value, 0);
  const fixedCostPerProcedure = procedures.length > 0 ? totalFixedCosts / procedures.length : 0;

  const calculatePricing = (proc: Procedure, margin: number): PricingResult => {
    const totalVariableCost = proc.variableCosts.reduce((sum, vc) => {
      const cost = variableCosts.find(v => v.id === vc.variableCostId);
      return sum + (cost ? cost.costPerUnit * vc.quantity : 0);
    }, 0);

    const fixedCostAllocation = fixedCostPerProcedure;
    const totalCost = totalVariableCost + fixedCostAllocation;
    const suggestedPrice = margin < 100 ? totalCost / (1 - margin / 100) : totalCost * 2;
    const finalPrice = suggestedPrice;
    const profit = finalPrice - totalCost;

    return {
      procedureId: proc.id,
      procedureName: proc.name,
      totalVariableCost,
      fixedCostAllocation,
      totalCost,
      desiredMargin: margin,
      suggestedPrice,
      finalPrice,
      profit,
    };
  };

  const handleCalculate = () => {
    if (selectedProcedureId) {
      const proc = procedures.find(p => p.id === selectedProcedureId);
      if (proc) {
        const margin = customMargin !== null ? customMargin : proc.desiredMargin;
        const result = calculatePricing(proc, margin);
        setResults([result]);
      }
    } else {
      // Calculate all
      const allResults = procedures.map(proc => {
        const margin = proc.desiredMargin;
        return calculatePricing(proc, margin);
      });
      setResults(allResults);
    }
  };

  const handleCalculateAll = () => {
    const allResults = procedures.map(proc => calculatePricing(proc, proc.desiredMargin));
    setResults(allResults);
  };

  const formatCurrency = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const chartData = results.map(r => ({
    name: r.procedureName.length > 15 ? r.procedureName.substring(0, 15) + '...' : r.procedureName,
    custo: r.totalCost,
    lucro: r.profit,
  }));

  const totalProfit = results.reduce((sum, r) => sum + r.profit, 0);
  const totalRevenue = results.reduce((sum, r) => sum + r.finalPrice, 0);
  const avgMargin = results.length > 0
    ? results.reduce((sum, r) => sum + r.desiredMargin, 0) / results.length
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Calculadora de Precificação</h2>
        <p className="text-gray-500 mt-1">Calcule o preço ideal dos seus serviços</p>
      </div>

      {/* Calculator Panel */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
            <Calculator size={20} className="text-teal-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Configurar Cálculo</h3>
            <p className="text-sm text-gray-500">Selecione um procedimento ou calcule todos</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Procedimento</label>
            <select
              value={selectedProcedureId}
              onChange={e => setSelectedProcedureId(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
            >
              <option value="">Todos os procedimentos</option>
              {procedures.map(proc => (
                <option key={proc.id} value={proc.id}>{proc.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Margem Personalizada (%)</label>
            <input
              type="number"
              value={customMargin ?? ''}
              onChange={e => setCustomMargin(e.target.value ? parseFloat(e.target.value) : null)}
              placeholder="Usar margem do procedimento"
              min="0"
              max="500"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={handleCalculate}
              disabled={procedures.length === 0}
              className="flex-1 flex items-center justify-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition-colors font-medium text-sm disabled:opacity-50"
            >
              <Calculator size={16} />
              Calcular
            </button>
            <button
              onClick={handleCalculateAll}
              disabled={procedures.length === 0}
              className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors font-medium text-sm disabled:opacity-50"
            >
              Todos
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="mt-4 bg-amber-50 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-700">
            <p className="font-medium">Fórmula de Precificação:</p>
            <p className="mt-1">
              Preço = (Custo Variável + Rateio Custo Fixo) ÷ (1 - Margem%)
            </p>
            <p className="mt-1 text-amber-600">
              Rateio fixo atual: {formatCurrency(fixedCostPerProcedure)} por procedimento
              (Total: {formatCurrency(totalFixedCosts)} ÷ {procedures.length || 1} procedimentos)
            </p>
          </div>
        </div>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg">
              <DollarSign size={20} className="mb-2" />
              <p className="text-sm text-teal-100">Receita Total</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-5 text-white shadow-lg">
              <TrendingUp size={20} className="mb-2" />
              <p className="text-sm text-green-100">Lucro Total</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalProfit)}</p>
            </div>
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-5 text-white shadow-lg">
              <Calculator size={20} className="mb-2" />
              <p className="text-sm text-indigo-100">Margem Média</p>
              <p className="text-2xl font-bold mt-1">{avgMargin.toFixed(1)}%</p>
            </div>
          </div>

          {/* Chart */}
          {chartData.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4">Comparativo: Custo vs Lucro</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => `R$${v}`} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="custo" name="Custo" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="lucro" name="Lucro" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Detailed Results */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Resultado Detalhado</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Procedimento</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Custo Var.</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Custo Fixo</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Custo Total</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Margem</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Preço Final</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Lucro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {results.map((r, i) => (
                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-800 text-sm">{r.procedureName}</td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600">{formatCurrency(r.totalVariableCost)}</td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600">{formatCurrency(r.fixedCostAllocation)}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-800">{formatCurrency(r.totalCost)}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-xs font-medium">
                          {r.desiredMargin}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-bold text-teal-600">{formatCurrency(r.finalPrice)}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-bold ${r.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(r.profit)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50 font-bold">
                    <td className="px-4 py-3 text-sm">TOTAL</td>
                    <td className="px-4 py-3 text-right text-sm">
                      {formatCurrency(results.reduce((s, r) => s + r.totalVariableCost, 0))}
                    </td>
                    <td className="px-4 py-3 text-right text-sm">
                      {formatCurrency(results.reduce((s, r) => s + r.fixedCostAllocation, 0))}
                    </td>
                    <td className="px-4 py-3 text-right text-sm">
                      {formatCurrency(results.reduce((s, r) => s + r.totalCost, 0))}
                    </td>
                    <td className="px-4 py-3 text-right text-sm">-</td>
                    <td className="px-4 py-3 text-right text-sm text-teal-600">
                      {formatCurrency(totalRevenue)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-green-600">
                      {formatCurrency(totalProfit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Pricing Breakdown for single procedure */}
          {results.length === 1 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4">
                📋 Detalhamento: {results[0].procedureName}
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
                  <span className="text-sm text-red-700">Custos Variáveis (materiais)</span>
                  <span className="font-bold text-red-700">{formatCurrency(results[0].totalVariableCost)}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-xl">
                  <span className="text-sm text-orange-700">Rateio de Custos Fixos</span>
                  <span className="font-bold text-orange-700">{formatCurrency(results[0].fixedCostAllocation)}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-100 rounded-xl">
                  <span className="text-sm text-gray-700 font-medium">Custo Total</span>
                  <span className="font-bold text-gray-800">{formatCurrency(results[0].totalCost)}</span>
                </div>
                <div className="flex items-center justify-center">
                  <ArrowRight size={20} className="text-gray-400" />
                </div>
                <div className="flex items-center justify-between p-3 bg-teal-50 rounded-xl">
                  <span className="text-sm text-teal-700">Margem de Lucro ({results[0].desiredMargin}%)</span>
                  <span className="font-bold text-teal-700">{formatCurrency(results[0].profit)}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-teal-600 rounded-xl text-white">
                  <span className="font-medium">💰 Preço de Venda Sugerido</span>
                  <span className="text-2xl font-bold">{formatCurrency(results[0].finalPrice)}</span>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Empty State */}
      {results.length === 0 && procedures.length === 0 && (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
          <Calculator size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">Nenhum procedimento disponível</p>
          <p className="text-gray-400 text-sm mt-1">
            Cadastre custos fixos, variáveis e procedimentos para calcular a precificação
          </p>
        </div>
      )}
    </div>
  );
}
