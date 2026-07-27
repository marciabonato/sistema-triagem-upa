export class ApiService {
    async carregarHistoricoPacientes() {
        return new Promise((resolve) => {
            setTimeout(() => {
                const jsonMockado = `[
          {"nome": "Histórico Maria", "idade": 72, "cpf": "11122233344", "sintomas": "Crise hipertensiva"},
          {"nome": "Histórico Pedro", "idade": 21, "cpf": "55566677788", "sintomas": "Escoriações leves"}
        ]`;
                resolve(JSON.parse(jsonMockado));
            }, 500);
        });
    }
}
