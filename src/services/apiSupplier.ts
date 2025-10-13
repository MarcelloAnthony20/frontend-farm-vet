import axios, { AxiosResponse } from 'axios';
import API_URL from './api';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export interface SupplierData {
  cnpj: string;
  email?: string;
  nome: string;
  telefone?: string;
}

export interface SearchResponse {
  data: SupplierData[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_fornecedor: number;
    limit: number;
  };
}

export default {
  async addSupplier(data: SupplierData): Promise<ApiResponse<SupplierData>> {
    try {
      const response: AxiosResponse<ApiResponse<SupplierData>> =
        await axios.post(`${API_URL}/fornecedores/add`, data);
      return response.data;
    } catch (error: any) {
      return error.response?.data ?? { success: false, message: error.message };
    }
  },

  async getSupplier(): Promise<SupplierData[]> {
    try {
      const response: AxiosResponse<ApiResponse<SupplierData[]>> =
        await axios.get(`${API_URL}/fornecedores/listagem`);
      return response.data.data ?? [];
    } catch (error: any) {
      throw new Error('Erro ao buscar fornecedores: ' + error.message);
    }
  },

  async searchSupplier(query: string, page = 1, limit = 10): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> =
        await axios.get(`${API_URL}/fornecedores/nome/search`, {
          params: { query, page, limit }
        });
      return response.data;
    } catch (error: any) {
      return error.response?.data;
    }
  },

  async getSupplierById(id: number): Promise<SupplierData | null> {
    try {
      const response: AxiosResponse<ApiResponse<SupplierData>> =
        await axios.get(`${API_URL}/fornecedores/${id}`);
      return response.data.data ?? null;
    } catch {
      return null;
    }
  },

  async updateSupplier(
    id: number,
    data: Partial<SupplierData>
  ): Promise<ApiResponse<SupplierData>> {
    try {

      const form = new URLSearchParams();
      Object.entries(data).forEach(([key, val]) => {
        if (val != null) form.append(key, String(val));
      });

      const response: AxiosResponse<ApiResponse<SupplierData>> =
        await axios.post(
          `${API_URL}/fornecedores/edit/${id}`,
          form,
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          }
        );
      return response.data;
    } catch (error: any) {
      return error.response?.data ?? { success: false, message: error.message };
    }
  },

  async deleteSupplier(id: number): Promise<ApiResponse<null>> {
    try {
      const form = new URLSearchParams();
      const response: AxiosResponse<ApiResponse<null>> =
        await axios.post(
          `${API_URL}/fornecedores/delete/${id}`,
          form,
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          }
        );
      return response.data;
    } catch (error: any) {
      return error.response?.data ?? { success: false, message: error.message };
    }
  },

  async reactivateSupplier(id: number): Promise<ApiResponse<null>> {
    try {
      const form = new URLSearchParams();
      const response: AxiosResponse<ApiResponse<null>> =
        await axios.post(
          `${API_URL}/fornecedores/reactivate/${id}`,
          form,
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          }
        );
      return response.data;
    } catch (error: any) {
      return error.response?.data ?? { success: false, message: error.message };
    }
  },

  async searchDesativados(query: string, page = 1, limit = 10): Promise<SearchResponse> {
    try {
      const response: AxiosResponse<SearchResponse> =
        await axios.get(`${API_URL}/fornecedores/desativados/search`, {
          params: { query, page, limit }
        });
      return response.data;
    } catch (error: any) {
      return error.response?.data;
    }
  }
};
