# 🚗 Finance Flow

### Controle de gastos para motoristas de aplicativos

PWA de finanças pessoais criado para a rotina de quem dirige de **Uber/99** e também tem salário ou outras rendas. Lançamento rápido, meta diária que se recalcula sozinha e dinheiro guardado que não se mistura com o do mês.

[![PWA](https://img.shields.io/badge/PWA-instalável-7c3aed)](#como-usar)
[![Offline](https://img.shields.io/badge/funciona-offline-10b981)](#como-usar)
[![Sem cadastro](https://img.shields.io/badge/sem-cadastro%20·%20dados%20no%20aparelho-2563eb)](#privacidade-e-dados)
[![GitHub Pages](https://img.shields.io/badge/hospedado-GitHub%20Pages-111827)](https://rfgobetti.github.io/driver-financa/)

**▶️ Teste agora:** https://rfgobetti.github.io/driver-financa/

---

## Por que este projeto existe

Aplicativos de finanças genéricos não entendem a rotina de quem dirige: o ganho é diário e variável, parte da despesa é custo da corrida (combustível, manutenção), existe uma meta de dias trabalhados no mês e o dinheiro guardado precisa ficar separado do saldo do mês, sem virar "despesa" quando é usado. O Finance Flow foi desenhado em cima dessas regras, testado no uso real, dia após dia.

## Funcionalidades

### 📊 Dashboard
- **Meta do mês no topo**, com o progresso sempre visível: quanto fez, quanto falta e quanto precisa por dia restante.
- Cards de **Resultado** (receita total − despesas total), **Receitas do Mês**, **Corridas do Mês**, **Receitas Extras**, **Despesas** e **Metas**.
- Toque num card e ele detalha: categorias com ícone, percentual e barra proporcional. Em Corridas, o **líquido** (bruto Uber/99 − despesas de corrida); em Receitas Extras, Salário + Outros.
- **Comparação mensal** entre dois meses: receitas, despesas, resultado, ganho por km e km rodado.
- Tema claro/escuro com ícone que indica o destino: lua visível vai para o escuro, sol visível volta para o claro.

### 📅 Meta do mês
- Valor, base à escolha (**faturamento Uber/99**, **lucro Uber/99** ou **saldo total**) e calendário para marcar os dias de trabalho, ou o mês todo. O calendário fica recolhido e só expande ao tocar, para não ocupar a tela.
- O **feito** é o resultado do mês inteiro na base escolhida, desde o dia 1, mesmo se a meta for criada no meio do mês. Os dias marcados que já passaram são só registro; a divisão usa os **dias restantes**.
- O valor por dia **recalcula conforme os lançamentos**: rendeu menos, a meta diária sobe; rendeu mais, desce.
- Na virada do mês: manter a meta anterior ou definir uma nova.

### 🗂️ Caixinhas
- Guardar é **manual**, a partir do saldo disponível, digitando em **R$ ou em % do disponível** (um campo preenche o outro), nunca acima do disponível.
- **Utilizar saldo** com motivo registrado. Uso de reserva **não pesa como despesa do mês**, não aparece no detalhe de despesas e **nunca ultrapassa o total guardado**: sem saldo, sem utilização.
- **⚖️ Rebalancear**: redistribui o guardado entre as caixinhas, com prévia do que entra e sai de cada uma e atalho para dividir igual.
- Excluir caixinha com saldo exige destino: transferir para outra (existente ou nova), registrar que já foi usado ou desconsiderar, com confirmação irreversível.
- Mês negativo que as caixinhas não cobrem vira **dívida carregada**, abatida dos próximos ganhos antes das metas e visível no dashboard até zerar.

### 🧾 Lançamentos e relatório
- Receitas (Uber, 99, Salário, Extra) com km rodado; despesas por categoria, com marcação de **despesa de corrida**.
- Histórico editável e excluível, confirmações e erros em modais e avisos dentro do app, nada de diálogos do navegador.
- Relatório por mês com médias por km, impressão/PDF e **exportar/importar JSON** para backup e troca de aparelho.

## Como usar

1. Abra https://rfgobetti.github.io/driver-financa/ no Chrome do celular.
2. Menu ⋮ → **Instalar app** / Adicionar à tela inicial.
3. Use como aplicativo: abre em tela cheia e funciona offline.

## Privacidade e dados

Sem conta, sem servidor, sem rastreamento. Tudo fica no **localStorage do aparelho**. O outro lado disso: faça backup em **Relatório → Exportar JSON** de vez em quando, e importe no aparelho novo quando trocar de celular.

## Tecnologias e decisões

| Área | Escolha | Por quê |
|---|---|---|
| Front-end | HTML, CSS e JavaScript puros | Zero dependências, carregamento instantâneo, fácil de hospedar e manter |
| App | PWA (manifest + service worker) | Instala no celular e funciona offline sem loja de aplicativos |
| Dados | localStorage + exportação JSON | Privacidade total e simplicidade, sem custo de servidor |
| Hospedagem | GitHub Pages | Deploy simples a cada atualização do repositório |
| Segurança | CSP restritiva, sem scripts inline, eventos via `data-action`, textos do usuário escapados | Proteção contra XSS mesmo com dados digitados livremente |
| Acessibilidade | HTML semântico, `aria-label` nos controles, foco visível, layout sem rolagem horizontal | Usável no celular, com uma mão, entre uma corrida e outra |

## Estrutura

```
index.html                  telas e modais
manifest.json               manifesto do PWA
sw.js                       service worker (offline + atualização)
assets/
  css/                      base, componentes, impressão
  js/
    state.js                estado e persistência
    calc.js                 cálculos do mês e comparações
    format.js               moeda, datas e tema
    ui/                     dashboard, receitas, despesas, metas,
                            meta mensal e caixinhas, relatório, navegação
public/icons/               ícones do app (SVG e PNG)
```

## Estado atual

- Em uso real, com lançamentos diários de corridas, salário e despesas.
- Evoluindo em versões frequentes a partir do uso: dashboard, meta mensal com calendário, caixinhas com guardar/utilizar/rebalancear e comparação entre meses já estão no ar.
- Histórico com seletor de mês e busca por observação, para editar ou incluir lançamento em qualquer mês.

## Autor

Desenvolvido por [@rfgobetti](https://github.com/rfgobetti), a partir do uso real dirigindo por aplicativo: cada regra do app nasceu de um problema concreto de controle financeiro na rua.
