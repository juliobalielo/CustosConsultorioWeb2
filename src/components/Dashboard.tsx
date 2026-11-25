import { FixedCost, VariableCost, Procedure } from '../types';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  Package,
  Stethoscope,
  Target,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

interface DashboardProps {
  fixedCosts: FixedCost[];
  variableCosts: VariableCost[];
  procedures: Procedure[];
}

const COLORS = ['#0d9488', '#0891b2', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export default function Dashboard({ fixedCosts, variableCosts, procedures }: DashboardProps) {
  const totalFixedCosts = fixedCosts.reduce((sum, c) => sum + c.value, 0);
  const totalVariableItems = variableCosts.length;
  const totalProcedures = procedures.length;

  const avgMargin = procedures.length > 0
    ? procedures.reduce((sum, p) => sum + p.desiredMargin, 0) / procedures.length
    : 0;

  const totalRevenue = procedures.reduce((sum, p) => sum + p.finalPrice, 0);
  const totalEstimatedProfit = procedures.reduce((sum, p) => {
    const varCost = p.variableCosts.reduce((s, vc) => {
      const vCost = variableCosts.find(v => v.id === vc.variableCostId);
      return s + (vCost ? vCost.costPerUnit * vc.quantity : 0);
    }, 0);
    const fixedAllocation = totalFixedCosts / Math.max(totalProcedures, 1);
    const totalCost = varCost + fixedAllocation;
    return sum + (p.finalPrice - totalCost);
  }, 0);

  // Cost breakdown by category
  const categoryData = fixedCosts.reduce((acc, cost) => {
    const existing = acc.find(item => item.name === cost.category);
    if (existing) {
      existing.value += cost.value;
    } else {
      acc.push({ name: cost.category, value: cost.value });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  // Procedures by category
  const procedureCategoryData = procedures.reduce((acc, proc) => {
    const existing = acc.find(item => item.name === proc.category);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ name: proc.category, count: 1 });
    }
    return acc;
  }, [] as { name: string; count: number }[]);

  const formatCurrency = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-gray-500 mt-1">Visão geral dos custos e precificação do consultório</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Custos Fixos/Mês</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(totalFixedCosts)}</p>
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
              <Receipt size={22} className="text-red-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Receita Potencial</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
              <DollarSign size={22} className="text-green-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Lucro Estimado</p>
              <p className="text-2xl font-bold text-teal-600 mt-1">{formatCurrency(totalEstimatedProfit)}</p>
            </div>
            <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center">
              <TrendingUp size={22} className="text-teal-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Margem Média</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{avgMargin.toFixed(1)}%</p>
            </div>
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
              <Target size={22} className="text-indigo-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <Receipt size={20} />
            <span className="font-medium">Custos Fixos</span>
          </div>
          <p className="text-3xl font-bold mt-2">{fixedCosts.length}</p>
          <p className="text-teal-100 text-sm mt-1">itens cadastrados</p>
        </div>

        <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl p-5 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <Package size={20} />
            <span className="font-medium">Insumos</span>
          </div>
          <p className="text-3xl font-bold mt-2">{totalVariableItems}</p>
          <p className="text-cyan-100 text-sm mt-1">materiais cadastrados</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-5 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <Stethoscope size={20} />
            <span className="font-medium">Procedimentos</span>
          </div>
          <p className="text-3xl font-bold mt-2">{totalProcedures}</p>
          <p className="text-indigo-100 text-sm mt-1">serviços cadastrados</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {categoryData.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Custos Fixos por Categoria</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {procedureCategoryData.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Procedimentos por Categoria</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={procedureCategoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} name="Procedimentos" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Alerts */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-4">Status do Sistema</h3>
        <div className="space-y-3">
          {fixedCosts.length === 0 && (
            <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl">
              <AlertTriangle size={18} className="text-amber-500" />
              <span className="text-sm text-amber-700">Nenhum custo fixo cadastrado. Adicione os custos do consultório para calcular a precificação.</span>
            </div>
          )}
          {variableCosts.length === 0 && (
            <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl">
              <AlertTriangle size={18} className="text-amber-500" />
              <span className="text-sm text-amber-700">Nenhum custo variável cadastrado. Adicione os materiais e insumos utilizados.</span>
            </div>
          )}
          {procedures.length === 0 && (
            <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl">
              <AlertTriangle size={18} className="text-amber-500" />
              <span className="text-sm text-amber-700">Nenhum procedimento cadastrado. Cadastre os serviços oferecidos pelo consultório.</span>
            </div>
          )}
          {fixedCosts.length > 0 && variableCosts.length > 0 && procedures.length > 0 && (
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
              <CheckCircle size={18} className="text-green-500" />
              <span className="text-sm text-green-700">Sistema configurado! Todos os dados necessários estão cadastrados para precificação.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
