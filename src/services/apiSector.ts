import axios, { AxiosResponse } from "axios";

const API_URL = 'http://localhost:8000';

interface ApiResponse<T> {
  data: T;
}

interface SectorData {
  codigo: string;
  nome: string;
}

export default {
  async getSectors(): Promise<SectorData[]> {
    try {
      const response: AxiosResponse<ApiResponse<SectorData[]>> = await axios.get(`${API_URL}/setor/listagem`);
      return response.data.data;
    } catch (error: any) {
      throw new Error('Erro ao buscar setores: ' + error.message);
    }
  }
  ,
    async searchSectors(filters: { query?: string; page?: string; limit?: string }): Promise<SectorData[]> {
      try {
      const params: any = {};
      if (filters.query) params.query = filters.query;
      if (filters.page) params.page = filters.page;
      if (filters.limit) params.limit = filters.limit;

      const response: AxiosResponse<ApiResponse<SectorData[]>> = await axios.get(
        `${API_URL}/setor/search`,
        { params }
      );
      return response.data.data;
      } catch (error: any) {
      throw new Error('Erro ao buscar setores: ' + error.message);
      }
    },
    async createSector(sector: { codigo: string; nome: string }): Promise<SectorData> {
      try {
        const response: AxiosResponse<ApiResponse<SectorData>> = await axios.post(
          `${API_URL}/setor/add`,
          sector
        );
        return response.data.data;
      } catch (error: any) {
        throw new Error('Erro ao criar setor: ' + error.message);
      }
    },
    async deleteSector(id: string): Promise<void> {
      try {
        await axios.delete(`${API_URL}/setor/delete/${id}`);
      } catch (error: any) {
        throw new Error('Erro ao deletar setor: ' + error.message);
      }
    },
    async editSector(id: string,  codigo: string, nome: string ): Promise<SectorData> {
      try { 
        const response: AxiosResponse<ApiResponse<SectorData>> = await axios.post(
          `${API_URL}/setor/edit/${id}`,
          {codigo, nome}
        );
        return response.data.data;
      } catch (error: any) {
        throw new Error('Erro ao editar setor: ' + error.message);
      }
    }
}
