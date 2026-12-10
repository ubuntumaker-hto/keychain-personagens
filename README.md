# Gerador de Chaveiros e Cards de Personagens — NuRIA

Gerador web para criação de arquivos SVG preparados para **corte e gravação a laser** a partir de personagens, ícones, símbolos e ilustrações vetoriais.

O projeto foi adaptado a partir do gerador de chaveiros e cards de futebol e mantém o mesmo fluxo de trabalho:

- carregar um arquivo SVG;
- escolher entre **Chaveiro** ou **Card**;
- configurar dimensões e argola;
- identificar o autor, quando necessário;
- gerar o arquivo para fabricação.

## Convenção de cores

O SVG exportado utiliza:

| Cor | Função |
|---|---|
| **Vermelho** | Corte |
| **Azul** | Gravação vetorial |
| **Preto** | Preenchimento opcional para gravação |

O preenchimento preto normalmente demanda mais tempo de gravação que o uso somente de linhas.

---

## 1. Obtendo um personagem em SVG

O gerador possui atalhos para quatro fontes externas de arquivos vetoriais:

### Pokemon

https://svgcrown.com/pokemon.php

Coleção voltada a personagens Pokémon.

### Game-Icons

https://game-icons.net/

Grande coleção de ícones e símbolos vetoriais.

### Free-SVG

https://freesvg.org/

Biblioteca de ilustrações e desenhos em SVG.

### SVG-repo

https://www.svgrepo.com/

Biblioteca com grande variedade de ícones e ilustrações vetoriais.

> Os sites são apenas fontes externas de arquivos. Verifique a licença e as condições de uso indicadas na página de origem de cada desenho antes de utilizar ou redistribuir o conteúdo.

Depois de obter o arquivo:

1. clique em **Selecionar SVG**;
2. escolha o desenho;
3. aguarde o processamento;
4. confira o SVG original na pequena área de visualização;
5. confira a peça gerada na prancheta milimetrada.

---

## 2. Formato Chaveiro

No modo **Chaveiro**, o gerador tenta criar uma base acompanhando o contorno externo do personagem.

É possível configurar:

- **Tamanho** — altura nominal do desenho;
- **Margem da base** — distância entre o desenho e o contorno vermelho;
- **Furo**;
- **Espessura da argola**;
- **Posição da argola**.

O tamanho inicial é **30 mm**.

### Contorno automático

Personagens e ícones podem possuir várias partes externas separadas.

Exemplos:

- estrelas isoladas;
- acessórios separados;
- detalhes flutuantes;
- desenhos formados por vários elementos sem contato entre si.

Quando o gerador detecta que a expansão normal produziria várias ilhas de corte independentes, ele cria automaticamente uma base externa contínua.

Dependendo da proporção do desenho, essa base pode ser:

- elíptica; ou
- retangular com cantos arredondados.

A gravação interna do personagem é preservada.

---

## 3. Formato Card

No modo **Card**, o desenho é ajustado automaticamente dentro de um cartão.

Valores iniciais:

- largura: **38 mm**;
- altura: **50 mm**;
- raio dos cantos: **3 mm**;
- margem interna: **4 mm**.

Esses valores podem ser alterados.

### Card com argola

Mantenha marcada a opção:

**Adicionar argola**

O card recebe furo e argola na região superior.

### Card sem argola

Desmarque:

**Adicionar argola**

O sistema gera somente o cartão, sem furo.

---

## 4. Argola

Quando a argola estiver ativa, podem ser ajustados:

### Furo

Diâmetro interno da argola.

Valor inicial:

**4,0 mm**

### Espessura

Quantidade de material ao redor do furo.

Valor inicial:

**1,25 mm**

### Posição

Controla a posição horizontal da argola na parte superior da peça.

No modo:

- **Chaveiro** — inicia em **25%**;
- **Card** — inicia centralizada em **50%**.

---

## 5. Identificação do autor

A identificação é opcional.

Para utilizar:

1. marque **Identificar autor**;
2. digite o nome.

O nome é inserido:

- em **azul**;
- aproximadamente **5 mm abaixo da peça**;
- fora da linha de corte.

A identificação também é utilizada no nome do arquivo exportado.

Sem identificação, o sistema usa automaticamente:

```text
aluno
```

---

## 6. Nome dos arquivos

O nome do arquivo segue o padrão:

```text
formato-autor-personagem.svg
```

Exemplos:

```text
chaveiro-herbert-pikachu.svg
chaveiro-aluno-pikachu.svg
card-herbert-pikachu.svg
card-aluno-pikachu.svg
```

O nome do personagem é obtido a partir do nome do arquivo SVG carregado e é normalizado automaticamente.

---

## 7. Preenchimento preto

A opção **Preenchimento preto** adiciona preenchimento às regiões apropriadas no arquivo final.

Quando desmarcada, a saída prioriza o desenho vetorial em azul.

Quando marcada, as regiões preenchidas são exportadas em preto, mantendo os contornos de gravação.

> O preenchimento preto é aplicado ao arquivo final. A prévia continua priorizando o contorno azul para facilitar a conferência da geometria.

---

## 8. Compatibilidade dos SVGs

O resultado depende da estrutura do SVG utilizado.

O gerador trabalha diretamente com geometria vetorial e oferece suporte aos elementos mais comuns:

- `path`;
- `circle`;
- `ellipse`;
- `rect`;
- `line`;
- `polygon`;
- `polyline`;
- referências internas simples com `<use>`.

Também são consideradas transformações SVG e regras de preenchimento `evenodd` e `nonzero`.

### Arquivos recomendados

Prefira SVGs:

- com `viewBox`;
- compostos por formas vetoriais;
- com formas fechadas;
- sem efeitos visuais complexos;
- com boa separação entre áreas;
- com nível de detalhe compatível com o tamanho físico da peça.

### Limitações

Recursos como:

- máscaras complexas;
- `clipPath` complexos;
- filtros;
- imagens rasterizadas incorporadas;
- efeitos especiais;
- CSS externo;
- referências externas;

podem não ser convertidos de forma idêntica ao desenho original.

Quando isso ocorrer, procure uma versão mais simples do SVG.

---

## 9. Visualização e fabricação

A prancheta apresenta uma grade em milímetros e as dimensões finais aproximadas.

Antes de cortar, confira:

1. dimensões da peça;
2. posição da argola;
3. diâmetro do furo;
4. espessura mínima das regiões;
5. linha vermelha de corte;
6. linhas azuis de gravação;
7. preenchimentos pretos, quando utilizados.

Sempre faça um teste antes de produzir uma série de peças ou trabalhar com um material novo.

---

## 10. Teste local

Como o projeto utiliza o PathKit através de CDN, execute a página por um servidor HTTP local.

Na pasta do projeto:

```bash
python3 -m http.server 8000 > servidor.log 2>&1 &
```

Acesse:

```text
http://localhost:8000
```

Para encerrar:

```bash
pkill -f "http.server 8000"
```

Caso o navegador mantenha uma versão antiga dos arquivos:

```text
Ctrl + Shift + R
```

---

## Estrutura do projeto

```text
.
├── index.html
├── style.css
├── script.js
└── README.md
```

Não há processo de compilação.

---

## Publicação no GitHub Pages

O projeto pode ser hospedado diretamente no GitHub Pages.

Na raiz do repositório mantenha:

```text
index.html
style.css
script.js
README.md
```

No GitHub:

1. abra **Settings**;
2. entre em **Pages**;
3. selecione **Deploy from a branch**;
4. selecione a branch `main`;
5. selecione `/ (root)`;
6. salve.

---

## Tecnologias utilizadas

- HTML;
- CSS;
- JavaScript;
- SVG;
- PathKit / Skia PathOps em WebAssembly.

---

## Projeto

Desenvolvido no contexto das atividades do **NuRIA — Núcleo de Pesquisas em Robótica e IA**.

## Google Analytics 4

Consulte a [documentação central de monitoramento](https://github.com/ubuntumaker-hto/ubuntumaker-hto.github.io/blob/main/docs/MONITORAMENTO.md) para ver o inventário, o painel Data Studio e as pendências administrativas.

Versão configurada para produção: **1.1.0**.

A integração usa o ID de medição `G-M36REG812P` e Consent Mode básico. O aviso oferece **Aceitar** e **Recusar**. **Preferências de cookies**, ao final da página, permite alterar a decisão. A preferência e o prefixo de cookies são exclusivos desta ferramenta. A revogação bloqueia eventos futuros e remove os cookies de estatísticas da ferramenta.

A ferramenta usa `environment: "production"`. A tag só carrega com consentimento, a página oficial <https://ubuntumaker-hto.github.io/keychain-personagens/> (ou seu `index.html`) e ausência de parâmetros de consulta. Ambas as rotas usam a URL canônica e o título **Gerador de chaveiros e cards de personagens - NuRIA**. Prévias e endereços locais ficam fora da coleta.

O módulo envia manualmente uma visualização da página com a URL canônica, sem incluir parâmetros de consulta, conteúdo inserido ou arquivos nessa visualização. O código desativa os sinais do Google e a personalização de anúncios.

A configuração efetiva da Medição otimizada ainda precisa ser conferida no fluxo web do GA4. A configuração esperada mantém a Medição otimizada, os sinais do Google, a personalização de anúncios, a coleta de dados fornecidos pelo usuário e as integrações publicitárias desativados.

Nos testes automatizados, sirva os arquivos pela interceptação de requisições do navegador. Para validar o consentimento no modo de produção simulado, intercepte a origem oficial, a tag e o endpoint do Google. Não envie eventos reais.
