import { FilaService, TriagemService, ApiService } from "./services/index.js";
import { StatusAtendimento } from "./models/index.js";
import { demonstrarTipos } from "./exemplos/TiposPrimitivos.js";

async function executarSimulacao() {
  console.log("=== INICIANDO SIMULAÇÃO DO HOSPITAL ===");

  // Demonstração rápida de tipos primitivos e expressões (exigido pelo exercício)
  const demo = demonstrarTipos();
  console.log("[DEMO-TIPOS]", demo.resumo, "| soma=", demo.soma);

  const fila = new FilaService();
  const triagem = new TriagemService();
  const api = new ApiService();

  // 1. Carga de Dados Assíncrona (R06)
  const historico = await api.carregarHistoricoPacientes();
  console.log(
    `[API] Carregados ${historico.length} registros históricos de pacientes.`,
  );

  // 2. Fluxo de Entrada e Atendimento (R01 / R03)
  const p1 = fila.cadastrarPaciente(
    "Carlos Almeida",
    24,
    "12345678901",
    "Dor de cabeça moderada",
  );
  const p2 = fila.cadastrarPaciente(
    "Ana Souza",
    67,
    "98765432100",
    "Falta de ar aguda",
  );

  // Triagem do paciente 2 (Ana Souza - Idosa e Urgente)
  fila.atualizarPaciente(p2.id, {
    prioridade: triagem.avaliarRisco(
      { temperatura: 38.5, saturacao: 91, frequenciaCardiaca: 110 },
      p2.sintomas,
    ),
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(),
  });

  // 3. Exibição da Fila Médica Ordenada por Critérios
  const filaOrdenada = fila.obterFilaMedicaOrdenada();
  console.log("\n--- Fila de Atendimento Médico Ordenada ---");
  filaOrdenada.forEach((p, idx) =>
    console.log(
      `${idx + 1}° - ${p.nome} (${p.idade} anos) | Risco: ${p.prioridade}`,
    ),
  );
}

executarSimulacao();
