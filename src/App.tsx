import { useState } from 'react';
import { TabType, FixedCost, VariableCost, Procedure } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FixedCosts from './components/FixedCosts';
import VariableCosts from './components/VariableCosts';
import Procedures from './components/Procedures';
import PricingCalculator from './components/PricingCalculator';

// Sample data for demonstration
const SAMPLE_FIXED_COSTS: FixedCost[] = [
  { id: '1', name: 'Aluguel do consultório', category: 'Infraestrutura', value: 4500, description: 'Sala comercial 60m²' },
  { id: '2', name: 'Recepcionista', category: 'Pessoal', value: 2800, description: 'Salário + encargos' },
  { id: '3', name: 'Auxiliar de consultório', category: 'Pessoal', value: 2500, description: 'Salário + encargos' },
  { id: '4', name: 'Energia elétrica', category: 'Infraestrutura', value: 800, description: 'Média mensal' },
  { id: '5', name: 'Internet e telefone', category: 'Tecnologia', value: 300, description: 'Plano empresarial' },
  { id: '6', name: 'Software de gestão', category: 'Tecnologia', value: 250, description: 'Sistema odontológico' },
  { id: '7', name: 'Contador', category: 'Administrativo', value: 600, description: 'Serviço mensal' },
  { id: '8', name: 'Marketing digital', category: 'Marketing', value: 1200, description: 'Redes sociais e Google Ads' },
  { id: '9', name: 'Plano de saúde', category: 'Pessoal', value: 1500, description: 'Para a equipe' },
  { id: '10', name: 'Material de limpeza', category: 'Infraestrutura', value: 200, description: 'Produtos de higiene' },
];

const SAMPLE_VARIABLE_COSTS: VariableCost[] = [
  { id: '1', name: 'Resina composta', unit: 'seringa', costPerUnit: 45, description: 'Fotoativável A2/A3' },
  { id: '2', name: 'Anestésico local', unit: 'ampola', costPerUnit: 3.5, description: 'Lidocaína 2%' },
  { id: '3', name: 'Luva descartável', unit: 'par', costPerUnit: 1.2, description: 'Procedimento' },
  { id: '4', name: 'Seringa descartável', unit: 'unidade', costPerUnit: 2.5, description: '3ml' },
  { id: '5', name: 'Agulha gengival', unit: 'unidade', costPerUnit: 1.8, description: 'Curta' },
  { id: '6', name: 'Algodão', unit: 'pacote', costPerUnit: 8, description: 'Rolo de algodão' },
  { id: '7', name: 'Cimento ionômero', unit: 'caixa', costPerUnit: 85, description: 'Vitrofill' },
  { id: '8', name: 'Fio de sutura', unit: 'unidade', costPerUnit: 12, description: '4-0' },
  { id: '9', name: 'Broca diamantada', unit: 'unidade', costPerUnit: 15, description: 'Various types' },
  { id: '10', name: 'Hipoclorito de sódio', unit: 'ml', costPerUnit: 0.5, description: 'Endodontia 2.5%' },
  { id: '11', name: 'Cone de gutapercha', unit: 'caixa', costPerUnit: 25, description: 'Principal' },
  { id: '12', name: 'Selante de fóssulas', unit: 'seringa', costPerUnit: 35, description: 'Preventivo' },
];

const SAMPLE_PROCEDURES: Procedure[] = [
  {
    id: '1',
    name: 'Restauração em resina',
    category: 'Clínica Geral',
    duration: 40,
    variableCosts: [
      { variableCostId: '1', quantity: 1 },
      { variableCostId: '2', quantity: 1 },
      { variableCostId: '3', quantity: 2 },
      { variableCostId: '4', quantity: 1 },
    ],
    desiredMargin: 60,
    suggestedPrice: 0,
    finalPrice: 250,
    description: 'Restauração direta em resina composta',
  },
  {
    id: '2',
    name: 'Extração simples',
    category: 'Cirurgia',
    duration: 30,
    variableCosts: [
      { variableCostId: '2', quantity: 2 },
      { variableCostId: '3', quantity: 2 },
      { variableCostId: '8', quantity: 1 },
    ],
    desiredMargin: 55,
    suggestedPrice: 0,
    finalPrice: 200,
    description: 'Extração de dente com anestesia local',
  },
  {
    id: '3',
    name: 'Tratamento de canal (1 canal)',
    category: 'Endodontia',
    duration: 60,
    variableCosts: [
      { variableCostId: '2', quantity: 3 },
      { variableCostId: '3', quantity: 3 },
      { variableCostId: '10', quantity: 30 },
      { variableCostId: '11', quantity: 1 },
      { variableCostId: '9', quantity: 2 },
    ],
    desiredMargin: 65,
    suggestedPrice: 0,
    finalPrice: 600,
    description: 'Endodontia em dente monorradicular',
  },
  {
    id: '4',
    name: 'Profilaxia dental',
    category: 'Clínica Geral',
    duration: 30,
    variableCosts: [
      { variableCostId: '3', quantity: 2 },
      { variableCostId: '6', quantity: 1 },
    ],
    desiredMargin: 50,
    suggestedPrice: 0,
    finalPrice: 150,
    description: 'Limpeza e polimento dental',
  },
  {
    id: '5',
    name: 'Selante de fóssulas',
    category: 'Odontopediatria',
    duration: 20,
    variableCosts: [
      { variableCostId: '3', quantity: 2 },
      { variableCostId: '12', quantity: 1 },
    ],
    desiredMargin: 55,
    suggestedPrice: 0,
    finalPrice: 120,
    description: 'Aplicação de selante preventivo',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [fixedCosts, setFixedCosts] = useLocalStorage<FixedCost[]>('odontocost-fixed-costs', SAMPLE_FIXED_COSTS);
  const [variableCosts, setVariableCosts] = useLocalStorage<VariableCost[]>('odontocost-variable-costs', SAMPLE_VARIABLE_COSTS);
  const [procedures, setProcedures] = useLocalStorage<Procedure[]>('odontocost-procedures', SAMPLE_PROCEDURES);

  const totalFixedCosts = fixedCosts.reduce((sum, c) => sum + c.value, 0);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            fixedCosts={fixedCosts}
            variableCosts={variableCosts}
            procedures={procedures}
          />
        );
      case 'fixed-costs':
        return (
          <FixedCosts
            fixedCosts={fixedCosts}
            setFixedCosts={setFixedCosts}
          />
        );
      case 'variable-costs':
        return (
          <VariableCosts
            variableCosts={variableCosts}
            setVariableCosts={setVariableCosts}
          />
        );
      case 'procedures':
        return (
          <Procedures
            procedures={procedures}
            setProcedures={setProcedures}
            variableCosts={variableCosts}
            totalFixedCosts={totalFixedCosts}
          />
        );
      case 'pricing':
        return (
          <PricingCalculator
            fixedCosts={fixedCosts}
            variableCosts={variableCosts}
            procedures={procedures}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />
      <main className="flex-1 lg:ml-0">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
