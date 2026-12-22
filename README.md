# Auditoria de Precificação Imobiliária — Loft SP

Web scraper em JavaScript (executado direto no Console do navegador) e auditoria de dados sobre **9.807 anúncios de apartamentos em São Paulo** na plataforma Loft (faixa de R$ 100 mil a R$ 300 mil), com foco em identificar inconsistências de cadastro que distorcem análises e modelos automatizados de precificação.

## Demonstração em vídeo
▶️ **[Assistir à execução do scraper e análise das falhas no Loom](https://www.loom.com/share/40da3d830e744bc597ab49dddf9b7ba9)**

## O Problema
Erros de digitação e valores espúrios publicados sem validação distorcem o preço por metro quadrado regional e comprometem modelos automatizados de *valuation* (AVMs) e análises comparativas de mercado.

## Principais Achados
- **Base coletada:** **9.807 anúncios** em São Paulo (faixa de R$ 100 mil a R$ 300 mil).
- **Regra de auditoria:** imóveis com **preço/m² abaixo de R$ 2.500** sinalizados como potenciais anomalias.
- **Resultado:** **239 inconsistências (~2,44% da amostra)**, incluindo distorções severas em bairros de alto padrão como Vila Nova Conceição e Consolação.
- **Recomendação:** implementação de travas lógicas na ingestão de dados para barrar valores fora de faixa antes da publicação.

## Como o `scraper.js` funciona
O script roda direto no DevTools do navegador (sem dependências externas ou backend), aproveitando a própria sessão de busca já carregada na página:

1. **Coleta por card (`rasparPaginaFocada`):** seleciona cada anúncio via `div[data-testid="card"]`, extrai o `ID_Loft` da URL do anúncio, captura `Preco_Venda` e `Area_m2` via expressões regulares (Regex) no texto renderizado e identifica o endereço na linha seguinte ao preço — descartando linhas que contenham `m²`, `vaga` ou `quarto`.
2. **Paginação assíncrona (`varrerSiteFocado`):** localiza a página atual em `nav[aria-label="pagination navigation"]`, clica no link da próxima página e aguarda `4000 ms` (`esperar`) antes de raspar novamente. Todo o loop é envolvido em `try/catch` para preservar os dados coletados caso a navegação seja interrompida.
3. **Exportação (`baixarCSVFocado`):** higieniza vírgulas do endereço (substituindo por ` -` para manter o alinhamento de colunas) e dispara automaticamente o download de `loft_imoveis_focado.csv` no navegador.

## Como reproduzir
1. Abra a página de busca filtrada na Loft.
2. Pressione `F12` e vá na aba **Console**.
3. Cole o conteúdo de `scraper.js` e pressione `Enter`.
4. Execute `varrerSiteFocado(N)`, substituindo `N` pela quantidade de páginas desejada.

## Uso de IA no Projeto
Projeto desenvolvido com fluxo assistido por IA generativa para estruturar os seletores do DOM, montar as expressões regulares de *parsing*, implementar a navegação assíncrona tolerante a falhas e acelerar a documentação técnica e a análise de negócio.

## Limitações conhecidas e evoluções possíveis
Por se tratar de uma ferramenta leve de estudo de caso via Console, existem pontos mapeados para uma eventual v2:
- **Deduplicação:** adicionar um `Set` por `ID_Loft` para evitar registros duplicados caso cards patrocinados se repitam entre páginas.
- **Exportação robusta:** substituir `data:text/csv` + `encodeURI` por `Blob` + `URL.createObjectURL` para evitar truncamento em endereços com `#` ou `&`.
- **Extração de ID e preço:** fazer *fallback* para links sem query string (`?`) e ancorar o seletor de preço em atributos específicos do DOM, em vez do primeiro `R$` do texto completo.
