import axios, { AxiosResponse } from 'axios';

const API_URL = 'http://localhost:8000';

interface PerdaData {
  data: string; 
  item_id: number; 
  setor_id?: string; 
  quantidade: number; 
  observacao?: string; 
  pessoa_requerente?: string; 
  requerimento?: string; 
  tipo_movimentacao: string; 
  nome_animal?: string; 
  ficha_clinica?: string; 
  tipo_saida?: string; 
  lote_id?: number;
}

interface ApiResponse {
    status: string;
    message?: string;

}


export default{

  async addPerda(data: PerdaData): Promise<ApiResponse> {
    try {
        const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/movimentacao/add`, data);
        return response.data;
    } catch (error: any) {
        throw new Error('Erro ao registrar perda: ' + (error.response?.data?.message || error.message));
    }
}
  

};