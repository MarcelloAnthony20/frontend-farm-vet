import axios, { AxiosResponse } from 'axios';
import API_URL from './api'; 

interface MovData {
  data: string; 
  item_id: number; 
  setor_codigo?: string; 
  quantidade: number; 
  observacao?: string; 
  pessoa_requerente?: string; 
  requerimento?: string; 
  tipo_movimentacao: string; 
  nome_animal?: string; 
  ficha_clinica?: string; 
  tipo_saida?: string; 
  numero_lote?: number;
  valor_unitario?: number;
  valor_total?: number;
  data_vencimento?: string;
  data_de_recebimento?: string;
  fornecedor_id?: number;
  via_compra?: string;
  documento_de_origem?: string;
}

interface ApiResponse {
    status: any;
    message?: string;

}


export default{

  async addMov(data: MovData): Promise<ApiResponse> {
    try {
        console.log('Dados enviados para movimentação:', data);
        const response: AxiosResponse<ApiResponse> = await axios.post(`${API_URL}/movimentacao/add`, data);
        return response.data;
    } catch (error: any) {
        throw new Error('Erro ao registrar movimentação: ' + (error.response?.data?.message || error.message));
    }
}
  

};
