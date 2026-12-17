# Gerador de Assinaturas de E-mail

Aplicação web estática para geração de assinaturas de e-mail corporativas em PNG, com **Painel de Controle** integrado e tema **Catppuccin Mocha**.

## Funcionalidades

- Geração instantânea de assinatura em `<canvas>` (1000×220 px).
- Seleção de empresas (**Grupo Batista**, **Distribuidora Moraes**, **Nestlé | Batista**).
- 4 cores configuráveis por empresa (Título/Ícones, Função/Setor, Dados e Cor de Fundo).
- Campos **Função** e **Setor** separados no formulário.
- Ícones vetoriais SVG (`Path2D`) para **Telefone**, **WhatsApp**, **Telegram** e **E-mail**.
- Download direto em `.png` ou cópia da imagem para a área de transferência.
- Painel de Controle para gerenciar empresas, logos, cores e campos extras.

## Privacidade e LGPD

Este projeto segue os princípios de **minimização e processamento local** da LGPD:
- Nenhum dado digitado pelo usuário é enviado para servidores externos.
- Não há banco de dados, analytics ou rastreamento de terceiros.
- O botão **Restaurar Padrões e Limpar Storage** permite apagar imediatamente todas as configurações salvas no `localStorage`.

## Créditos

- **Código original (V.2.0):** Vtreyz
- **Refatoração, Painel de Controle, LGPD e UI:** [Evaldo91](https://github.com/Evaldo91)

## Publicação no GitHub Pages

1. Faça push dos arquivos para um repositório no GitHub.
2. Acesse **Settings → Pages**.
3. Em **Branch**, selecione `main` e a pasta `/ (root)` e clique em **Save**.
