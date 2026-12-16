# 📒 Agenda de Contas a Pagar

Aplicativo web simples para controlar **contas a pagar, fornecedores e lembretes**.
Funciona direto no navegador (celular ou computador), sem servidor e sem cadastro.

## Funcionalidades

- **Início:** contas a vencer, contas atrasadas e lembretes, organizados por prazo
- **Contas:** cadastro de fornecedor, valor, vencimento, aviso antecipado e observações
- **Repetição:** contas mensais, semanais ou parceladas (ex.: 1/6)
- **Lembretes:** tarefas avulsas com data e hora (ex.: "ligar para o fornecedor")
- **Histórico:** contas pagas e lembretes concluídos, com opção de reabrir
- **Relatório:** gastos por período e por data, com total pago, em aberto e por fornecedor
- **Backup:** exportar e importar todos os dados em texto
- Edição de contas e lembretes em todas as telas
- Tema claro e escuro automático

## Como usar

Abra o arquivo `index.html` no navegador. Não precisa instalar nada.

## Publicar no GitHub Pages

1. Envie esta pasta para um repositório no GitHub.
2. Vá em **Settings → Pages**.
3. Em **Source**, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`.
4. Salve. Em alguns minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Estrutura

```
agenda-contas/
├── index.html      # estrutura das telas
├── css/style.css   # estilos (claro e escuro)
├── js/app.js       # lógica do aplicativo
└── README.md
```

## Onde ficam os dados?

Tudo é salvo no `localStorage` do navegador, apenas no aparelho de quem usa.
Nada é enviado para servidores. Use **Histórico → Backup dos dados** para guardar uma cópia
ou levar as informações para outro aparelho.

## Limitações

- Não envia notificações com o app fechado; os avisos aparecem ao abrir a agenda.
- Limpar os dados do navegador apaga a agenda (por isso existe o backup).
