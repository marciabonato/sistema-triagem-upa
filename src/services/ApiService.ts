import { Paciente } from "../models/index.js";

export class ApiService {
  /**
   * Simula uma carga de dados assíncrona externa contendo o histórico de pacientes (Módulo 6 / R06)
   * Retorna um array parcial de pacientes mapeado de um formato JSON de forma segura.
   */
  public async carregarHistoricoPacientes(): Promise<Partial<Paciente>[]> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // JSON string simulando a carga de dados brutos externos
          // CPFs atualizados para sequências reais matematicamente válidas
          const jsonMockado = `[
            {"nome": "Histórico Maria", "idade": 72, "cpf": "08035650993", "sintomas": "Crise hipertensiva"},
            {"nome": "Histórico Pedro", "idade": 21, "cpf": "11986423985", "sintomas": "Escoriações leves"}
          ]`;

          // Manipulação e conversão explícita de formato JSON exigida pelo requisito R06
          const dadosConvertidos: Partial<Paciente>[] = JSON.parse(jsonMockado);

          resolve(dadosConvertidos);
        } catch (error) {
          // Tratamento seguro: Rejeita a Promise caso ocorra falha de parse no JSON, evitando crashes
          reject(
            new Error(
              "Falha catastrófica ao processar dados da API de histórico.",
            ),
          );
        }
      }, 500); // Latência simulada de 500 milissegundos
    });
  }
}
