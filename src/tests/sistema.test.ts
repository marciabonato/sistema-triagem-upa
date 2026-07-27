// R07 — Validação automatizada utilizando o Node.js Test Runner nativo
import test from "node:test";
import assert from "node:assert";
import { FilaService, TriagemService } from "../services/index.js";
import { ClassificacaoRisco, StatusAtendimento } from "../models/index.js";

test("Deve cadastrar um paciente com sucesso quando os dados forem válidos", () => {
  const fila = new FilaService();
  const paciente = fila.cadastrarPaciente(
    "Lucas Silva",
    28,
    "12345678909",
    "Cefaleia forte",
  );

  assert.strictEqual(paciente.nome, "Lucas Silva");
  assert.strictEqual(paciente.status, StatusAtendimento.AGUARDANDO_TRIAGEM);
});

test("Deve disparar erro ao tentar cadastrar paciente com CPF inválido", () => {
  const fila = new FilaService();
  assert.throws(() => {
    fila.cadastrarPaciente("Invalido", 30, "111", "Sintoma");
  }, /CPF Inválido/);
});

test("Deve ordenar a fila médica priorizando classificação crítica (Cor) e Idade", () => {
  const fila = new FilaService();
  const triagem = new TriagemService();

  // Cadastro de pacientes mockados (R01)
  const p1 = fila.cadastrarPaciente(
    "Jovem Verde",
    20,
    "12345678901",
    "Tosse leve",
  );
  const p2 = fila.cadastrarPaciente(
    "Idoso Amarelo",
    65,
    "12345678902",
    "Falta de ar",
  );
  const p3 = fila.cadastrarPaciente(
    "Jovem Emergência",
    25,
    "12345678903",
    "Dor no peito",
  );

  // Vinculando classificações da triagem e atualizando status (R03)
  fila.atualizarPaciente(p1.id, {
    prioridade: triagem.avaliarRisco(
      { temperatura: 36.5, saturacao: 96, frequenciaCardiaca: 80 },
      p1.sintomas,
    ),
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(),
  });

  fila.atualizarPaciente(p2.id, {
    prioridade: triagem.avaliarRisco(
      { temperatura: 38.5, saturacao: 92, frequenciaCardiaca: 105 },
      p2.sintomas,
    ),
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(),
  });

  fila.atualizarPaciente(p3.id, {
    prioridade: triagem.avaliarRisco(
      { temperatura: 36.0, saturacao: 85, frequenciaCardiaca: 140 },
      p3.sintomas,
    ),
    status: StatusAtendimento.AGUARDANDO_MEDICO,
    dataHoraTriagem: new Date(),
  });

  // Executa o algoritmo de ordenação da fila (R04)
  const filaOrdenada = fila.obterFilaMedicaOrdenada();

  // Validações estritas do posicionamento final da fila de prioridade
  assert.strictEqual(filaOrdenada.length, 3);
  assert.strictEqual(filaOrdenada[0].prioridade, ClassificacaoRisco.EMERGENCIA); // 1º Lugar: Vermelho
  assert.strictEqual(filaOrdenada[1].prioridade, ClassificacaoRisco.URGENTE); // 2º Lugar: Amarelo
  assert.strictEqual(
    filaOrdenada[2].prioridade,
    ClassificacaoRisco.POUCO_URGENTE,
  ); // 3º Lugar: Verde
});
