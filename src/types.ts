export interface FixedCost {
  id: string;
  name: string;
  category: string;
  value: number;
  description: string;
}

export interface VariableCost {
  id: string;
  name: string;
  unit: string;
  costPerUnit: number;
  description: string;
}

export interface Procedure {
  id: string;
  name: string;
  category: string;
  duration: number; // em minutos
  variableCosts: ProcedureVariableCost[];
  desiredMargin: number; // percentual de margem desejada
  suggestedPrice: number;
  finalPrice: number;
  description: string;
}

export interface ProcedureVariableCost {
  variableCostId: string;
  quantity: number;
}

export interface PricingResult {
  procedureId: string;
  procedureName: string;
  totalVariableCost: number;
  fixedCostAllocation: number;
  totalCost: number;
  desiredMargin: number;
  suggestedPrice: number;
  finalPrice: number;
  profit: number;
}

export type TabType = 'dashboard' | 'fixed-costs' | 'variable-costs' | 'procedures' | 'pricing';
