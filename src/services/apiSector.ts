import axios, { AxiosResponse } from "axios";
import API_URL from './api';

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
  pagination?: {
    current_page: number;
    limit: number;
    total_setores: number;
    total_pages: number;
  };
}

interface SectorData {
  codigo: string;
  nome: string;
}

export default {
  async getSectors(): Promise<SectorData[]> {
    try {
      const response: AxiosResponse<ApiResponse<SectorData[]>> = await axios.get(`${API_URL}/setores`);
      return response.data.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar setores: ' + error.message);
    }
  }
  ,
  async searchSectors(filters: { query?: string; page?: string | number; limit?: string | number }): Promise<ApiResponse<SectorData[]>> {
    try {
      const params: any = {};
      if (filters.query) params.q = filters.query;
      if (filters.page) params.page = filters.page;
      if (filters.limit) params.limit = filters.limit;

      const response: AxiosResponse<ApiResponse<SectorData[]>> = await axios.get(
        `${API_URL}/setores`,
        { params }
      );
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar setores: ' + error.message);
    }
  },
  async createSector(sector: { codigo: string; nome: string }): Promise<SectorData> {
    const response: AxiosResponse<ApiResponse<SectorData>> = await axios.post(
      `${API_URL}/setores`,
      sector
    );
    return response.data.data;
  },
  async deleteSector(codigo: string): Promise<{ success: boolean; message: string }> {
    try {
      const response: AxiosResponse<{ success: boolean; message: string }> = await axios.patch(
        `${API_URL}/setores/${codigo}`,
        { is_ativo: false }
      );
      return response.data;
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Erro ao desativar setor' };
    }
  },
  async reactivateSector(codigo: string): Promise<{ success: boolean; message: string }> {
    try {
      const response: AxiosResponse<{ success: boolean; message: string }> = await axios.patch(
        `${API_URL}/setores/${codigo}`,
        { is_ativo: true }
      );
      return response.data;
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Erro ao reativar setor' };
    }
  },
  async editSector(codigo: string, nome: string, novoCodigo?: string): Promise<SectorData> {
    const payload: { codigo?: string; nome: string } = { nome };
    if (novoCodigo) {
      payload.codigo = novoCodigo;
    }

    const response: AxiosResponse<ApiResponse<SectorData>> = await axios.patch(
      `${API_URL}/setores/${codigo}`,
      payload
    );
    return response.data.data;
  },
  async searchDesativados(filters: { query?: string; page?: string | number; limit?: string | number }): Promise<any> {
    try {
      const params: any = { status: 'inativo' };
      if (filters.query) params.q = filters.query;
      if (filters.page) params.page = filters.page;
      if (filters.limit) params.limit = filters.limit;

      const response: AxiosResponse<any> = await axios.get(
        `${API_URL}/setores`,
        { params }
      );
      return response.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar setores desativados: ' + error.message);
    }
  }
}
