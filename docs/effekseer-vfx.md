# Effekseer no Ludo Rivals

## O que foi integrado
- Skill do Codex: `.agents/skills/effekseer-vfx-studio/`.
- Runtime WebGL oficial, WASM, amostras e texturas locais em `tatico/vendor/effekseer/`.
- `tatico/effekseer-vfx.js`: camada WebGL transparente, independente do canvas do tabuleiro, sem interceptar cliques. Coordenadas normalizadas, câmera ortográfica e escala baseada no tamanho da mesa.
- `tatico/motion.js`: acionamento nos mesmos eventos confirmados da apresentação atual; seu cancelamento interrompe também as novas partículas.
- `tatico/app.js`: pré-carga somente ao entrar em uma partida.

| Evento | Amostra do Effekseer | Animação existente |
|---|---|---|
| Captura | Blow1, com cor de captura selecionada (gelo, sol ou nova) | Preservada |
| Congelar/descongelar | Blow1, tonalidade fria | Casca e fragmentos de gelo preservados |
| Teleporte | Simple_Ring_Shape1 | Origem e destino preservados |
| Proteção e espelho | Simple_Ring_Shape1; Blow1 ao atingir escudo | Estado e artes persistentes preservados |
| Saída, carta, chegada | Cure1 | Preservada |
| Turbo | Blow1 na primeira aterrissagem | Trilha e aterrissagens preservadas |

O dado, os duelos em janela e os confetes da vitória continuam no sistema existente. A primeira versão não substitui os 15 cosméticos da loja nem contém efeitos personalizados produzidos no editor. As amostras nativas podem ser substituídas por exportações do editor após a validação visual.

## Desempenho e segurança da partida
O motor não interfere no estado, na rede ou na duração dos turnos. A carga não é aguardada pelo jogo. Se o runtime, uma amostra ou WebGL falhar, as animações atuais continuam. Limite de cinco emissões simultâneas, DPR máximo 1,5, dimensão máxima de 720 pixels e loop ativo apenas enquanto há partículas. A aba oculta e a preferência de movimento reduzido cancelam tudo. O runtime nativo é carregado sob demanda e não entra na lista obrigatória de pré-cache; em partidas offline, as animações existentes continuam mesmo sem esses recursos.

## Testar localmente
Da raiz, execute `node --test tests/effekseer-vfx.test.mjs` (Node 22+). A compilação do WASM e as texturas são verificadas; os testes do gerenciador usam dublês, não GPU real.

Sirva a raiz por HTTP (por exemplo, `python3 -m http.server 8000`) e abra `/tatico/?nova-partida`. Não use `file://`.
1. Inicie Turbo e experimente as cartas de teleporte, proteção, congelamento, espelho e uma captura.
2. Confira se os efeitos acompanham o peão e a casa; valide os tabuleiros tradicional e estrela.
3. Teste rolagens seguidas, saída da partida, redimensionamento, mudança de orientação, aba oculta e redução de movimento.
4. Repita com `?nova-partida&vfx-off` para comparar com os efeitos anteriores.
5. Em iOS Safari e Android Chrome, verifique FPS/temperatura, transparência, cores, tamanho dos efeitos e ausência de bloqueios. Se houver problemas, reduza escala/emissores ou use apenas o fallback até ajustar.
6. No GitHub Pages, confirme HTTP 200 para JS, WASM, efeitos e texturas, e `Content-Type: application/wasm`.

A validação de GPU e dispositivos reais ainda está pendente; não publique a versão principal sem revisar as amostras em jogo.
