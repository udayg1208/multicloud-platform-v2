export interface CostData {
  provider: string;
  instanceType: string;
  hourlyCost: number;
  monthlyCost: number;
  currency: string;
}

export class CostOptimizationService {
  private costData: Map<string, CostData[]> = new Map();

  constructor() {
    this.initializeCostData();
  }

  private initializeCostData() {
    // Sample cost data for demonstration
    this.costData.set('aws', [
      { provider: 'aws', instanceType: 't2.micro', hourlyCost: 0.0116, monthlyCost: 8.35, currency: 'USD' },
      { provider: 'aws', instanceType: 't2.small', hourlyCost: 0.023, monthlyCost: 16.70, currency: 'USD' }
    ]);
    
    this.costData.set('azure', [
      { provider: 'azure', instanceType: 'Standard_B1s', hourlyCost: 0.0105, monthlyCost: 7.56, currency: 'USD' },
      { provider: 'azure', instanceType: 'Standard_B2s', hourlyCost: 0.042, monthlyCost: 30.24, currency: 'USD' }
    ]);
    
    this.costData.set('gcp', [
      { provider: 'gcp', instanceType: 'e2-micro', hourlyCost: 0.0048, monthlyCost: 3.46, currency: 'USD' },
      { provider: 'gcp', instanceType: 'e2-small', hourlyCost: 0.026, monthlyCost: 18.72, currency: 'USD' }
    ]);
  }

  compareCosts(instanceType: string): CostData[] {
    const allCosts: CostData[] = [];
    
    for (const [provider, costs] of this.costData.entries()) {
      const matchingCost = costs.find(cost => 
        cost.instanceType.toLowerCase().includes(instanceType.toLowerCase())
      );
      if (matchingCost) {
        allCosts.push(matchingCost);
      }
    }
    
    return allCosts.sort((a, b) => a.monthlyCost - b.monthlyCost);
  }

  getOptimizationRecommendations(currentProvider: string, currentInstanceType: string) {
    const currentCost = this.getCurrentCost(currentProvider, currentInstanceType);
    const alternatives = this.compareCosts(currentInstanceType);
    
    const savings = alternatives
      .filter(cost => cost.provider !== currentProvider)
      .map(cost => ({
        provider: cost.provider,
        instanceType: cost.instanceType,
        monthlySavings: currentCost.monthlyCost - cost.monthlyCost,
        percentageSavings: ((currentCost.monthlyCost - cost.monthlyCost) / currentCost.monthlyCost) * 100
      }))
      .filter(rec => rec.monthlySavings > 0)
      .sort((a, b) => b.monthlySavings - a.monthlySavings);

    return {
      currentCost,
      recommendations: savings,
      potentialSavings: savings.reduce((total, rec) => total + rec.monthlySavings, 0)
    };
  }

  private getCurrentCost(provider: string, instanceType: string): CostData {
    const costs = this.costData.get(provider) || [];
    return costs.find(cost => cost.instanceType === instanceType) || {
      provider,
      instanceType,
      hourlyCost: 0,
      monthlyCost: 0,
      currency: 'USD'
    };
  }

  trackSpending(provider: string, monthlyBudget: number) {
    const currentCosts = this.costData.get(provider) || [];
    const totalMonthlyCost = currentCosts.reduce((total, cost) => total + cost.monthlyCost, 0);
    
    return {
      provider,
      currentSpend: totalMonthlyCost,
      budget: monthlyBudget,
      remaining: monthlyBudget - totalMonthlyCost,
      overBudget: totalMonthlyCost > monthlyBudget,
      utilizationPercentage: (totalMonthlyCost / monthlyBudget) * 100
    };
  }
}
