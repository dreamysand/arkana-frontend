import axios from '@/src/lib/axios';

export interface SellerDashboardData {
  revenue: number;
  sold_books: number;
  new_orders: number;
  satisfaction: number;
  chart: {
    label: string;
    value: number;
  }[];
}

export interface ReportItem {
  label: string;
  total_orders: number;
  total_books: number;
  revenue: number;
}

export const sellerService = {
  getDashboard(): Promise<SellerDashboardData> {
    return axios
      .get('/sellers/dashboard')
      .then(res => res.data.data);
  },

  async getReport(params: {
    type: 'day' | 'month' | 'year';
  }): Promise<ReportItem[]> {
    const res = await axios.get('/sellers/get-reports', {
      params
    });

    return res.data.data;
  },
};