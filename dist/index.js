import { FilaService, TriagemService, ApiService } from "./services/index.js";
import { StatusAtendimento } from "./models/index.js";
import { demonstrarTipos } from "./exemplos/TiposPrimitivos.js";
async function executarSimulacao() {
    console.log("=== INICIANDO SIMULAÇÃO DO HOSPITAL ===");
    const demo = demonstrarTipos();
    console.log("[DEMO-TIPOS]", demo.resumo, "| soma=", demo.soma);
    const fila = new FilaService();
    const triagem = new TriagemService();
    const api = new ApiService();
    const historico = await api.carregarHistoricoPacientes();
    console.log(`[API] Carregados ${historico.length} registros históricos de pacientes.`);
    const p1 = fila.cadastrarPaciente("Carlos Almeida", 24, "12345678901", "Dor de cabeça moderada");
    const p2 = fila.cadastrarPaciente("Ana Souza", 67, "98765432100", "Falta de ar aguda");
    fila.atualizarPaciente(p2.id, {
        prioridade: triagem.avaliarRisco({ temperatura: 38.5, saturacao: 91, frequenciaCardiaca: 110 }, p2.sintomas),
        status: StatusAtendimento.AGUARDANDO_MEDICO,
        dataHoraTriagem: new Date(),
    });
    const filaOrdenada = fila.obterFilaMedicaOrdenada();
    console.log("\n--- Fila de Atendimento Médico Ordenada ---");
    filaOrdenada.forEach((p, idx) => console.log(`${idx + 1}° - ${p.nome} (${p.idade} anos) | Risco: ${p.prioridade}`));
}
executarSimulacao();
