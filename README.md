# Sistema de Triagem - Projeto

Resumo do projeto e alterações recentes.

## Descrição

Projeto de demonstração em TypeScript para cadastro e gerenciamento de pacientes (simulação de uma UPA/triagem). Implementa cadastro, atualização e ordenação de fila por prioridade de risco e idade.

## O que foi alterado / adicionado

- Adicionado `src/exemplos/TiposPrimitivos.ts`: exemplos de variáveis, tipos primitivos, inferência, tipagem explícita, operadores e expressões.
- Atualizado `src/index.ts` para chamar a demo de tipos e exibir um resumo rápido em runtime.
- Ajustado `package.json` para incluir `@types/node` (devDependency) para compatibilidade de tipos Node.
- Atualizado `tsconfig.json` para incluir `types: ["node"]`.

Arquivos principais modificados:

- `package.json`
- `tsconfig.json`
- `src/index.ts`
- `src/exemplos/TiposPrimitivos.ts`

## Como executar

1. Instalar dependências:

```bash
npm install
```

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

## Commit

As mudanças foram commitadas localmente com a mensagem:

`docs: add README and tipos example`

## Próximos passos sugeridos

- Adicionar `dev` script com `ts-node` para desenvolvimento rápido.
- Adicionar lint e formatação (ESLint/Prettier).
- Se desejar, posso empurrar (push) para o repositório remoto.
