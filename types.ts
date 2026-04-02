
export interface Customer {
  id: string;
  name: string;
  email: string;
  interests: string[];
  lastPurchase: string;
  totalSpent: number;
  segment: 'Collector' | 'Racer' | 'Restorer' | 'Casual';
  behavior: string[];
}

export interface InventoryItem {
  id: string;
  filename: string;
  label: string;
  year: number;
  price: number;
  specs: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'Active' | 'Draft' | 'Scheduled';
  engagement: number;
  reach: number;
  conversions: number;
}

export interface DeploymentTask {
  platform: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  priority: 'High' | 'Medium' | 'Low';
  details: string;
}
