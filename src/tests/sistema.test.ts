// R07 — Validação automatizada utilizando o Node.js Test Runner nativo
import test from "node:test";
import assert from "node:assert";
import { FilaService, TriagemService, ApiService } from "../services/index.js";
import { ClassificacaoRisco, StatusAtendimento } from "../models/index.js";

test("Deve cadastrar um paciente com sucesso quando os dados forem válidos", () => {
  const fila = new FilaService();
  const paciente = fila.cadastrarPaciente(
    "Lucas Silva",
    28,
    "41337116530", // CPF Matematicamente Válido
    "Cefaleia forte",
  );

  assert.strictEqual(paciente.nome, "Lucas Silva");
  assert.strictEqual(paciente.status, StatusAtendimento.AGUARDANDO_TRIAGEM);
});

test("Deve disparar erro ao tentar cadastrar paciente com CPF inválido", () => {
  const fila = new FilaService();
  assert.throws(() => {
    fila.cadastrarPaciente("Invalido", 30, "111", "Sintoma");
  }, /CPF Inválido para cadastro hospitalar/);
});

test("Deve ordenar a fila médica priorizando classificação crítica (Cor) e Idade", () => {
  const fila = new FilaService();
  const triagem = new TriagemService();

  // CPFs reais matematicamente válidos injetados
  const p1 = fila.cadastrarPaciente(
    "Jovem Verde",
    20,
    "49134772774",
    "Tosse leve",
  );
  const p2 = fila.cadastrarPaciente(
    "Idoso Amarelo",
    65,
    "20395217393",
    "Falta de ar",
  );
  const p3 = fila.cadastrarPaciente(
    "Jovem Emergência",
    25,
    "88056230327",
    "Dor no peito",
  );

  const agora = Date.now();

  fila.atualizarPaciente(p1.id, {
    prioridade: triagem.avaliarRisco(
      { temperatura: 36.5, saturacao: 96, frequenciaCardiaca: 80 },
      p1.sintomas,
    ),
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(agora),
  });

  fila.atualizarPaciente(p2.id, {
    prioridade: triagem.avaliarRisco(
      { temperatura: 38.5, saturacao: 92, frequenciaCardiaca: 105 },
      p2.sintomas,
    ),
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(agora + 1000),
  });

  fila.atualizarPaciente(p3.id, {
    prioridade: triagem.avaliarRisco(
      { temperatura: 36.0, saturacao: 85, frequenciaCardiaca: 140 },
      p3.sintomas,
    ),
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(agora + 2000),
  });

  const filaOrdenada = fila.obterFilaMedicaOrdenada();

  assert.strictEqual(filaOrdenada.length, 3);
  assert.strictEqual(filaOrdenada[0].prioridade, ClassificacaoRisco.EMERGENCIA);
  assert.strictEqual(filaOrdenada[1].prioridade, ClassificacaoRisco.URGENTE);
  assert.strictEqual(
    filaOrdenada[2].prioridade,
    ClassificacaoRisco.POUCO_URGENTE,
  );
});

test("Deve classificar corretamente em faixas decimais limítrofes usando ts-pattern", () => {
  const triagem = new TriagemService();

  const riscoFebreMediana = triagem.avaliarRisco(
    { temperatura: 39.45, saturacao: 98, frequenciaCardiaca: 80 },
    "Mal estar geral",
  );
  assert.strictEqual(riscoFebreMediana, ClassificacaoRisco.POUCO_URGENTE);

  const riscoCardiacoLimite = triagem.avaliarRisco(
    { temperatura: 36.5, saturacao: 98, frequenciaCardiaca: 100.5 },
    "Palpitação leve",
  );
  assert.strictEqual(riscoCardiacoLimite, ClassificacaoRisco.URGENTE);
});

test("Deve priorizar o idoso mais velho caso ambos possuam a mesma classificação de risco", () => {
  const fila = new FilaService();

  // CPFs reais matematicamente válidos injetados
  const idosoNovo = fila.cadastrarPaciente(
    "Idoso 61 anos",
    61,
    "27321487849",
    "Dor lombar",
  );
  const idosoAnciao = fila.cadastrarPaciente(
    "Idoso 85 anos",
    85,
    "13671716959",
    "Dor articular",
  );

  const agora = Date.now();

  fila.atualizarPaciente(idosoNovo.id, {
    prioridade: ClassificacaoRisco.URGENTE,
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(agora),
  });

  fila.atualizarPaciente(idosoAnciao.id, {
    prioridade: ClassificacaoRisco.URGENTE,
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(agora + 5000),
  });

  const filaOrdenadaIdosos = fila.obterFilaMedicaOrdenada();

  assert.strictEqual(filaOrdenadaIdosos[0].nome, "Idoso 85 anos");
  assert.strictEqual(filaOrdenadaIdosos[1].nome, "Idoso 61 anos");
});

test("Deve disparar erro de Truthiness/Falsiness se dados de cadastro vierem em branco", () => {
  const fila = new FilaService();

  assert.throws(() => {
    fila.cadastrarPaciente("   ", 30, "41337116530", "Sintomas");
  }, /Nome é obrigatório/);

  assert.throws(() => {
    fila.cadastrarPaciente("Marcos", -5, "41337116530", "Sintomas");
  }, /Idade inválida para cadastro/);
});

// COBERTURA DE ASSINCRONISMO EXIGIDA PELO REQUISITO R07
test("Deve carregar e processar o histórico de pacientes de forma assíncrona com sucesso", async () => {
  const api = new ApiService();

  // Executa e aguarda a resolução da Promise simulada
  const historico = await api.carregarHistoricoPacientes();

  assert.ok(Array.isArray(historico));
  assert.strictEqual(historico.length, 2);
  assert.strictEqual(historico[0].nome, "Histórico Maria");
  assert.strictEqual(historico[1].cpf, "11986423985");
});
