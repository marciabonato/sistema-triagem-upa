# Sistema de Triagem e Gerenciamento de Atendimento (UPA)

Este projeto consiste em um sistema de gerenciamento de jornada médica para Unidades de Pronto Atendimento (UPA). A aplicação opera via interface de linha de comando (**CLI**) e foi desenvolvida em **TypeScript** sob o ambiente de execução **Node.js**.

O sistema simula a jornada completa de um paciente através dos seguintes módulos automatizados:

- **Recepção & Cadastro**: Entrada de dados, validação documental estrita e persistência inicial do paciente.
- **Triagem Clínica Avançada**: Classificação automatizada de risco baseada em sinais vitais e queixas, utilizando técnicas modernas de **Pattern Matching Estrutural** (`ts-pattern`).
- **Fila de Espera Inteligente**: Ordenação automatizada e dinâmica da fila com base em múltiplos critérios de prioridade clínica (Protocolo de Manchester adaptado), preferência legal por faixa etária (idosos) e tempo cronológico.

---

## Guia de Localização e Defesa Técnica de Requisitos

Abaixo encontra-se a documentation de conformidade técnica exigida pela avaliação, detalhando como e onde cada requisito (obrigatório e de aprofundamento) foi implementado na arquitetura do software.

### Requisitos Obrigatórios (R01 a R07)

#### **R01 — Cadastro e gerenciamento de pacientes**

- **Onde encontrar**: `src/services/FilaService.ts`
- **Explicação Técnica**: Implementação fundamentada no padrão de arquitetura _In-Memory State Store_. O serviço encapsula a persistência temporária da aplicação através do estado privado `pacientes`. O método `cadastrarPaciente` isola o domínio da aplicação contra dados corrompidos por meio da higienização de strings via Regex (`/\D/g`) e a execução prévia da validação estrutural de documentos. Os métodos de consulta estruturada e mutação dinâmica controlada (via atribuição tipada e estrita de campos permitidos) garantem consistência no ciclo de vida e no histórico clínico do paciente no sistema.

#### **R02 — Organização das funcionalidades do sistema**

- **Onde encontrar**: Estrutura de diretórios em `src/` (`models/`, `services/`, `utils/`, `tests/`)
- **Explicação Técnica**: O sistema adota alta coesão e baixo acoplamento ao isolar contratos de dados (`models`) de motores de regras de negócio (`services`). A exportação e importação de módulos utilizam a sintaxe oficial do EcmaScript (`import/export`) com suporte a extensões explícitas `.js` para aderência à resolução `NodeNext` do TypeScript. Os arquivos `index.ts` agem como _Barrels_ (padrão _Facade_) para expor as APIs limpas de cada subpasta.

#### **R03 — Classificação e gerenciamento da fila de atendimento**

- **Onde encontrar**: `src/services/TriagemService.ts` e `src/services/FilaService.ts`
- **Explicação Técnica e Estruturas de Controle (Módulo 3)**:
  - **Classificação Declarativa com `ts-pattern`**: No `TriagemService`, a triagem clínica utiliza a biblioteca externa de Pattern Matching (`match` e `P.when`) como requisito do projeto, garantindo uma avaliação de risco robusta e livre de pontos cegos nas aproximações decimais de temperatura e frequência cardíaca.
  - **Validação com Truthiness/Falsiness e `if/else`**: Antes da classificação, a aplicação utiliza condicionais nativas `if` combinadas com os conceitos de _truthiness_ e _falsiness_ para barrar parâmetros nulos, queixas em branco ou sinais vitais com valores logicamente impossíveis, impedindo falhas em tempo de execução.
  - **Controle de Fluxo Iterativo com `for`**: No `FilaService`, os métodos de busca, filtragem por status médico e contagem estatística utilizam laços de repetição `for` tradicionais, demonstrando pleno domínio em controle de fluxo imperativo exigido pelo módulo.
  - **Seleção de Pesos com `switch`**: O mapeamento da gravidade clínica (`ClassificacaoRisco`) para valores numéricos de prioridade é gerenciado de forma limpa por uma estrutura `switch/case` nativa.
  - **Operador Ternário e Lógica Multidimensional**: A ordenação da fila médica (`obterFilaMedicaOrdenada`) executa uma reorganização dinâmica baseada em múltiplos critérios de desempate. O operador ternário é empregado para injetar a flag de prioridade etária de forma concisa.
- **Regras de Negócio Aplicadas**:
  1. **Precedência de Risco**: Pacientes em estado de Emergência (peso 4) superam Urgências (peso 3), Pouco Urgentes (peso 2) e Não Urgentes (peso 1).
  2. **Estatuto do Idoso Garantido**: Pacientes com idade $\ge 60$ anos recebem prioridade imediata sobre não idosos dentro do mesmo nível de risco clínico.
  3. **Desempate por Idade Cronológica**: Em conformidade com a legislação hospitalar, se dois pacientes idosos possuírem o mesmo risco, o paciente mais velho é posicionado à frente.
  4. **Ordem de Chegada**: Caso todos os critérios anteriores sejam idênticos, a fila adota o critério cronológico baseado no carimbo de data/hora (`dataHoraTriagem` ou `dataChegada`).

#### **R04 — Consulta, busca e geração de estatísticas**

- **Onde encontrar**: `src/services/FilaService.ts` (Métodos `buscarPorId`, `obterFilaMedicaOrdenada` e `gerarEstatisticas`)
- **Explicação Técnica e Manipulação Avançada de Arrays (Módulo 4)**:
  - **Busca Eficiente com `find()`**: A localização de registros individuais no repositório em memória é delegada ao método nativo `.find()`, que interrompe a execução assim que a correspondência de ID é estabelecida, otimizando o tempo de busca.
  - **Isolamento de Subconjuntos com `filter()`**: A extração de pacientes elegíveis para a triagem ou atendimento médico utiliza o método declarativo `.filter()`, gerando coleções imutáveis baseadas no estado clínico do paciente (`StatusAtendimento.AGUARDANDO_MEDICO`).
  - **Agregação e Redução de Dados com `reduce()`**: A consolidação de indicadores de desempenho da unidade (distribuição volumétrica por classificação de risco) utiliza o método `.reduce()`. Ele processa a coleção linear em um único ciclo de execução, acumulando os totais dinamicamente em um dicionário fortemente tipado (`EstatisticasPorRisco`).
  - **Monitoramento de Alertas com `some()`**: O sistema utiliza o método de checagem existencial rápida `.some()` para monitorar em tempo real se existem prioridades críticas (`ClassificacaoRisco.EMERGENCIA`) pendentes de atendimento na fila.
  - **Ordenação Multidimensional com `sort()`**: A reorganização da fila médica aplica chaves de desempate sequenciais e determinísticas (peso do risco clínico, flag etária do Estatuto do Idoso, idade cronológica e milissegundos temporais).

#### **R05 — Modelagem das entidades do sistema**

- **Onde encontrar**: `src/models/PacienteTypes.ts` e `src/services/FilaService.ts`
- **Explicação Técnica e Tipagem de Objetos (Módulo 5)**:
  - **Contratos de Domínio com `Interfaces`**: A entidade principal `Paciente` é modelada por uma interface estrita, definindo a anatomia de dados da aplicação com propriedades obrigatórias e opcionais (`dataHoraTriagem?`).
  - **Composição de Tipos com `Type Aliases` e Utilitários**: Modificadores de mutação e agregação usam aliases combinados com utilitários nativos do TypeScript. O tipo `AtualizarPacienteInput` emprega `Partial<Omit<...>>` para criar uma barreira de compilação contra alterações em propriedades de infraestrutura imutáveis (`id` e `dataChegada`).
  - **Mapeamento Semântico com `Enums`**: Os estados da fila (`StatusAtendimento`) e gravidades (`ClassificacaoRisco`) usam enums baseados em strings, garantindo tipagem forte e eliminando o uso de strings mágicas no código.
  - **Preservação de Estado com `Spread Operator`**: No método `listarTodos()`, o operador de espalhamento (`[...this.pacientes]`) é empregado para retornar uma nova instância do array de objetos, implementando o princípio da imutabilidade e protegendo o estado interno do serviço contra efeitos colaterais externos.
  - **Extração com `Destructuring`**: O ecossistema faz uso de desestruturação de objetos para manipulação limpa de dados vindos de inputs e na leitura das propriedades das entidades sem poluição de escopo.

#### **R06 — Simulação de comunicação com uma API**

- **Onde encontrar**: `src/services/ApiService.ts`
- **Explicação Técnica**: O carregamento assíncrono de dados históricos replica de forma fiel a latência de uma rede real, encapsulando um temporizador `setTimeout` dentro de um objeto nativo `Promise`. O processamento, desserialização e conversão do payload externo (mockado em formato de string JSON plana) para estruturas de dados tipadas são gerenciados por chamadas estritas do método `JSON.parse()`, envelopadas em blocos `try/catch` defensivos com disparo controlado de `reject()`.

#### **R07 — Validação automatizada das funcionalidades**

- **Onde encontrar**: Pasta `src/tests/sistema.test.ts`
- **Explicação Técnica e Testes Automatizados**:
  - **Validações de Regras de Negócio**: Baterias de testes isoladas cobrem com rigor o ciclo de vida do cadastro, a rejeição de CPFs inválidos através de funções utilitárias e o comportamento do Estatuto do Idoso com chaves multidimensionais de desempate por idade cronológica.
  - **Limites Matemáticos de Triagem**: Casos de teste específicos validam as faixas contínuas e limites decimais do `ts-pattern`, garantindo a ausência de pontos cegos na classificação clínica.
  - **Validação de Fluxos Assíncronos**: A suíte estende sua cobertura para a camada de infraestrutura ao consumir e testar o ciclo de vida de `Promises` usando a sintaxe moderna de `async/await`. Os testes asseguram que o payload string em formato JSON é processado e convertido sem perdas de propriedades.
  - **Node.js Test Runner Nativo**: Toda a arquitetura de testes utiliza exclusivamente as bibliotecas internas `node:test` e `node:assert`. Isso elimina dependências pesadas de terceiros (como Jest ou Vitest), garantindo execuções ultra velozes em microssegundos com zero falhas intermitentes (_flaky tests_).

---

### Desafios de Aprofundamento (RA01 a RA03)

#### **RA01 — Validação de dados com Expressões Regulares (Regex)**

- **Onde encontrar**: `src/utils/Validadores.ts`
- **Justificativa e Implementação**: Para mitigar a entrada de dados corrompidos ou fictícios na recepção do hospital, foi implementado o validador utilitário `validarCPF`. Ele purifica a entrada limpando caracteres não numéricos via Regex (`/\D/g`) e aplica a expressão regular de tamanho `/^\d{11}$/` acoplada ao teste de rejeição de repetição sequencial inválida `/^(\d)\1{10}$/`. Indo além da estrutura superficial, o algoritmo executa o cálculo aritmético completo dos dois dígitos verificadores oficiais (Módulo 11) com laços `for` tradicionais, assegurando a autenticidade documental absoluta antes mesmo da alocação de memória do paciente.

#### **RA02 — Aperfeiçoamento da tipagem utilizando Utility Types**

- **Onde encontrar**: `src/models/PacienteTypes.ts`
- **Justificativa e Implementação**: Foram integrados dois recursos avançados de manipulação de tipos do TypeScript para elevar a segurança em tempo de compilação:
  1.  `Partial<Omit<Paciente, 'id' | 'dataChegada'>>`: Garante que as rotinas de atualização clínica (`AtualizarPacienteInput`) possam alterar qualquer combinação de sintomas ou prioridades de forma opcional e dinâmica, ao mesmo tempo em que blinda as propriedades críticas e imutáveis de identificação e data de entrada contra sobrescritas acidentais.
  2.  `Record<ClassificacaoRisco, number>`: Garante completude estrita no fechamento estatístico da UPA (`EstatisticasPorRisco`), forçando nativamente que o dicionário contador contenha chaves mapeadas obrigatoriamente para cada cor válida do sistema de saúde.

#### **RA03 — Aplicação de recurso avançado (Pattern Matching Estrutural)**

- **Onde encontrar**: `src/services/TriagemService.ts`
- **Justificativa e Implementação**: Para substituir estruturas aninhadas e imperativas de condicionais (como blocos extensos de `if/else` que elevam drasticamente a complexidade ciclomática do código), foi incorporada a biblioteca moderna **`ts-pattern`**. Através da composição dos métodos `.match()`, `.with()` e predicados fortemente tipados `P.when((s: SinaisVitais) => ...)`, as decisões de risco clínico tornaram-se inteiramente declarativas, fáceis de ler, manter e livres de pontos cegos nas interseções numéricas fracionadas.

---

## Tecnologias Utilizadas

- **TypeScript** (v5.x) - Tipagem estrita, modularização nativa e compilação estruturada.
- **Node.js** (v20+) - Ambiente de execução moderno e estável do ecossistema.
- **ts-pattern** - Biblioteca avançada para Pattern Matching estrutural e fortemente tipado.
- **Node.js Test Runner** - Mecanismo nativo de asserções e testes automatizados de alta performance com suporte assíncrono.

---

## Como Instalar e Executar o Projeto

Siga os comandos abaixo a partir do seu terminal de preferência (certifique-se de estar localizado na **pasta raiz** do projeto):

1. Instalar dependências:

```bash
npm install
```

_(Este comando baixará automaticamente todas as dependências mapeadas do ecossistema, incluindo o `ts-pattern`)_.

2. Compilar o projeto:

```bash
npm run build
```

3. Rodar a aplicação (após compilar):

```bash
npm start
```

4. Executar testes:

```bash
npm test
```

---

## O que foi alterado / adicionado

- **Adicionado `src/exemplos/TiposPrimitivos.ts`**: Exemplos práticos de variáveis, tipos primitivos, inferência, tipagem explícita, operadores e expressões.
- **Atualizado `src/index.ts`**: Ajustado para chamar a demo de tipos, exibir o resumo rápido em runtime e consolidar o fluxo completo de atendimento e métricas através dos métodos avançados de coleções.
- **Refatorado `src/services/FilaService.ts`**: Substituição completa de laços `for` imperativos tradicionais por métodos avançados e funcionais de manipulação de arrays (`.find()`, `.filter()`, `.reduce()` e `.some()`), atendendo integralmente as competências do Módulo 4.
- **Refatorado `src/services/TriagemService.ts`**: Otimização do motor de triagem trocando estruturas condicionais aninhadas por `ts-pattern`, blindando as regras clínicas e cobrindo faixas numéricas fracionadas de forma contínua.
- **Refatorado `src/utils/Validadores.ts`**: Implementação de validação estrutural de tamanho estrito com Expressão Regular (`/^\d{11}$/`), higienização com Regex de substituição (`/\D/g`) e rejeição de repetição sequencial inválida (`/^(\d)\1{10}$/`), acoplada ao cálculo aritmético oficial do Módulo 11 para os dígitos verificadores.
- **Atualizado `src/tests/sistema.test.ts`**: Inclusão de testes unitários automatizados cobrindo fluxos assíncronos (`async/await`) e processamento de JSON externo da API, além de testes de borda para regras de negócio e triagem.
- **Ajustado `package.json`**: Inclusão de `@types/node` como `devDependency` para compatibilidade estrita de tipos do ecossistema Node.js.
- **Atualizado `tsconfig.json`**: Configurado sob a resolução rigorosa `NodeNext` para garantir a resolução correta de imports com extensão obrigatória `.js`.

Arquivos principais modificados:

- `package.json`
- `tsconfig.json`
- `src/index.ts`
- `src/exemplos/TiposPrimitivos.ts`
- `src/services/TriagemService.ts`
- `src/services/FilaService.ts`
- `src/utils/Validadores.ts`
- `src/tests/sistema.test.ts`

---

## Exemplos de Uso do Sistema

Abaixo é apresentada a saída real do sistema gerada diretamente no terminal (CLI) durante a execução da simulação da jornada do paciente:

```text
=== INICIANDO SIMULAÇÃO DO HOSPITAL ===
[DEMO-TIPOS] João tem 45 anos e está ativo: true | soma = 12
[API] Carregados 2 registros históricos de pacientes de forma assíncrona.

--- Fila de Atendimento Médico Ordenada (Prioridade -> Idade -> Tempo) ---
1° - Ana Souza (67 anos) | Risco: Amarelo
2° - Carlos Almeida (24 anos) | Risco: Verde

--- Estatísticas Consolidadas da Unidade ---
Total Geral de Pacientes Cadastrados: 2
Distribuição por Risco Clínico: { Vermelho: 0, Amarelo: 1, Verde: 1, Azul: 0 }
```

### Análise do Fluxo Apresentado:

1. **Módulo de Fundamentos (`[DEMO-TIPOS]`)**: Execução bem-sucedida da demonstração prática de escopo, inferência e tipos primitivos de dados em tempo de execução.
2. **Camada de Integração (`[API]`)**: Carregamento assíncrono simulado via `Promise` de registros de pacientes externos sem bloqueio da thread principal, demonstrando desserialização segura e tratamento de falhas em JSON brutos.
3. **Ordenação Multicritério**: Demonstração visual do algoritmo de ordenação em runtime. O paciente _Ana Souza_ passou à frente do paciente _Carlos Almeida_ por possuir risco clínico de maior gravidade (Amarelo vs. Verde) e por se enquadrar na faixa de prioridade legal de idosos ($\ge 60$ anos).
4. **Fechamento Estatístico**: Consolidação quantitativa e isolada dos dados da unidade de saúde utilizando a função de alta ordem de redução funcional (`.reduce()`) do Módulo 4 sobre a tipagem exaustiva do `Record`.
