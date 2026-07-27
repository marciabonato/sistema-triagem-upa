export enum ClassificacaoRisco {
  EMERGENCIA = "Vermelho",
  URGENTE = "Amarelo",
  POUCO_URGENTE = "Verde",
  NAO_URGENTE = "Azul",
}

export enum StatusAtendimento {
  AGUARDANDO_TRIAGEM = "Aguardando Triagem",
  AGUARDANDO_MEDICO = "Aguardando Médico",
  EM_CONSULTA = "Em Consulta",
  FINALIZADO = "Finalizado",
}

export interface Paciente {
  id: string;
  nome: string;
  cpf: string;
  idade: number;
  sintomas: string;
  dataChegada: Date;
  prioridade: ClassificacaoRisco;
  status: StatusAtendimento;
  dataHoraTriagem?: Date;
}

export type AtualizarPacienteInput = Partial<
  Omit<Paciente, "id" | "dataChegada">
>;
export type EstatisticasPorRisco = Record<ClassificacaoRisco, number>;
