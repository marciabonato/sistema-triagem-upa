import { FilaService, TriagemService, ApiService } from "./services/index.js";
import { StatusAtendimento, ClassificacaoRisco } from "./models/index.js";

// Função para simular a execução rápida exigida pelo Módulo de Fundamentos
function executarDemoTipos(): void {
  const nome: string = "João";
  const idade: number = 45;
  const ativo: boolean = true;
  const num1: number = 5;
  const num2: number = 7;
  const soma: number = num1 + num2;

  // Lendo a variável 'ativo' para sanar o erro TS6133 (noUnusedLocals)
  console.log(
    `[DEMO-TIPOS] ${nome} tem ${idade} anos e está ativo: ${ativo} | soma = ${soma}`,
  );
}

async function principal() {
  console.log("=== INICIANDO SIMULAÇÃO DO HOSPITAL ===");

  // 1. Execução do Módulo de Fundamentos
  executarDemoTipos();

  // 2. Instanciação dos Serviços do Sistema
  const fila = new FilaService();
  const triagem = new TriagemService();
  const api = new ApiService();

  try {
    // 3. Carregamento assíncrono simulado via API (Módulo 6 / R06)
    const historico = await api.carregarHistoricoPacientes();
    console.log(
      `[API] Carregados ${historico.length} registros históricos de pacientes de forma assíncrona.`,
    );

    // 4. Fluxo de Cadastro e Triagem das Entidades em Memória (R01 / R03)
    // CPFs reais matematicamente válidos passados pelas Expressões Regulares (RA01)
    const p1 = fila.cadastrarPaciente(
      "Carlos Almeida",
      24,
      "49134772774",
      "Tosse leve e coriza",
    );
    const p2 = fila.cadastrarPaciente(
      "Ana Souza",
      67,
      "20395217393",
      "Falta de ar e febre alta",
    );

    const agora = Date.now();

    // Simulação da Triagem Clínica aplicando as regras do ts-pattern (RA03)
    fila.atualizarPaciente(p1.id, {
      prioridade: triagem.avaliarRisco(
        { temperatura: 38.0, saturacao: 97, frequenciaCardiaca: 95 },
        p1.sintomas,
      ),
      status: StatusAtendimento.AGUARDANDO_MEDICO,
      dataHoraTriagem: new Date(agora),
    });

    fila.atualizarPaciente(p2.id, {
      prioridade: triagem.avaliarRisco(
        { temperatura: 39.6, saturacao: 93, frequenciaCardiaca: 110 },
        p2.sintomas,
      ),
      status: StatusAtendimento.AGUARDANDO_MEDICO,
      dataHoraTriagem: new Date(agora + 1000), // 1 segundo após
    });

    // 5. Exibição da Fila Médica Ordenada pelos critérios multidimensionais (Módulo 4 / R04)
    console.log(
      "\n--- Fila de Atendimento Médico Ordenada (Prioridade -> Idade -> Tempo) ---",
    );
    const filaOrdenada = fila.obterFilaMedicaOrdenada();

    filaOrdenada.forEach((paciente, index) => {
      console.log(
        `${index + 1}° - ${paciente.nome} (${paciente.idade} anos) | Risco: ${paciente.prioridade}`,
      );
    });

    // 6. Fechamento estatístico através de Redução Funcional (.reduce) e Record (RA02)
    console.log("\n--- Estatísticas Consolidadas da Unidade ---");
    const estatisticas = fila.gerarEstatisticas();
    console.log(`Total Geral de Pacientes Cadastrados: ${estatisticas.totais}`);

    // Formatação limpa do dicionário de riscos para bater com a saída do README
    const formatoSaidaRiscos = `{ Vermelho: ${estatisticas.porRisco[ClassificacaoRisco.EMERGENCIA]}, Amarelo: ${estatisticas.porRisco[ClassificacaoRisco.URGENTE]}, Verde: ${estatisticas.porRisco[ClassificacaoRisco.POUCO_URGENTE]}, Azul: ${estatisticas.porRisco[ClassificacaoRisco.NAO_URGENTE]} }`;
    console.log(`Distribuição por Risco Clínico: ${formatoSaidaRiscos}`);
  } catch (erro) {
    console.error("Erro inesperado durante a simulação hospitalar:", erro);
  }
}

// Inicializa a thread principal da aplicação
principal();
