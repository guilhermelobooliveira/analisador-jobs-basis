# JobLens Basis — analisador local de jobs fictícios

[**Acessar demonstração online**](https://pages.toqi.life/p/7rd3t6a7q3ie5hg4a7k6xcbvr4)

A demonstração é educativa e não se conecta a sistemas reais. Use apenas dados fictícios.

Aplicação web estática, responsiva e sem dependências de produção para visualizar execuções de jobs em uma amostra sintética ou importar um CSV local. Demonstra interface, leitura/validação de dados e indicadores básicos. **Não é um produto SAP, não se conecta a SAP e não foi implantado em ambiente empresarial.**

## Funcionalidades

- Amostra incorporada com seis execuções totalmente fictícias.
- Carregamento de CSV local, filtro de status e tabela de execuções.
- Indicadores de total, SUCCESS, FAILED e duração média do conjunto visível.
- Restauração da amostra e arquivo CSV sintético para experimentar.
- Layout adaptável a telas móveis e desktop; interface em português.
- Valores do CSV são inseridos no DOM por `textContent`, sem interpretar conteúdo como HTML.

## Executar

Mantenha `index.html`, `styles.css`, `core.js`, `app.js` e `sample-jobs.csv` na mesma pasta e abra `index.html` em um navegador moderno. Não requer instalação, compilação, servidor ou internet. Use **Carregar CSV local** para escolher o arquivo e **Restaurar amostra** para retornar ao conjunto de demonstração.

## Formato do CSV

UTF-8; cabeçalho obrigatório; separador vírgula. Os nomes das colunas não diferenciam maiúsculas/minúsculas; as seis colunas abaixo são obrigatórias:

| Coluna | Regra |
| --- | --- |
| `job_name` | Nome não vazio. |
| `status` | `SUCCESS`, `FAILED`, `RUNNING` ou `CANCELLED`. |
| `start_time` | Data/hora reconhecida pelo navegador; recomenda-se `YYYY-MM-DDTHH:mm:ssZ`. |
| `end_time` | Data/hora reconhecida; vazio somente para `RUNNING`. |
| `duration_minutes` | Número finito maior ou igual a zero. |
| `host` | Identificador não vazio. |

Campos com vírgulas, aspas ou quebras de linha devem seguir CSV padrão e ficar entre aspas; aspas internas são duplicadas. Cada registro deve ter o mesmo número de campos do cabeçalho. O arquivo `sample-jobs.csv` é um exemplo sintético válido. Datas sem fuso podem ser interpretadas de forma diferente por navegadores; prefira horário UTC (`Z`).

## Testes automatizados

Requer Node.js 18 ou superior; não instala dependências. Na raiz da pasta do projeto, execute:

```sh
node --test tests/core.test.js
```

Os testes cobrem campos citados e escapados, BOM, CRLF, quebras de linha em campos, cabeçalho inválido/duplicado, linhas inconsistentes, status, datas/duração e resumo vazio.

## Privacidade, escopo e limitações

- O projeto não faz requisições de rede, não envia arquivos e não grava os dados importados; a leitura e o processamento do CSV ocorrem na aba do navegador.
- Use somente dados de demonstração ou anonimizados. Não carregue informações profissionais, identificadores internos, dados pessoais ou conteúdo confidencial.
- A proteção de saída usa `textContent` para campos textuais, evitando que valores importados sejam interpretados como HTML. Isso não substitui validações de segurança, revisão de código ou controles de ambiente em um sistema produtivo.
- A importação é integral: CSV inválido é rejeitado e a lista anterior permanece. Não há paginação, ordenação, pesquisa textual, exportação, detecção de jobs atrasados, tratamento de calendário/locale, conexão SAP, autenticação ou garantia de uso em navegadores antigos.
- O esquema e a validação são um exemplo educacional, não uma especificação SAP. Os registros e hosts da demonstração são sintéticos; o projeto não usa dados reais de empregadores nem afirma experiência profissional de desenvolvimento JavaScript.
- O projeto foi elaborado com assistência de IA; a autoria assistida não representa implantação, validação corporativa ou endosso de qualquer empregador ou fabricante.

## Resumo curto para GitHub

> Dashboard responsivo e offline para analisar execuções fictícias de jobs SAP Basis. Permite carregar CSV local, filtrar status e visualizar indicadores de volume, sucesso, falhas e duração média. Sem dependências de produção, sem chamadas de rede e com testes automatizados Node.js para o parser e os cálculos. Projeto demonstrativo independente: não se conecta ao SAP e utiliza exclusivamente dados sintéticos.
