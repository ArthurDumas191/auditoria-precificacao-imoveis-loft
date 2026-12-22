/**
 * Web Scraper — Auditoria de Precificação Loft (SP)
 * Execução: colar no Console do navegador (F12) na página de busca da Loft
 * e chamar: varrerSiteFocado(numeroDePaginas)
 *
 * Exemplo: varrerSiteFocado(10)
 */

const esperar = (ms) => new Promise(resolve => setTimeout(resolve, ms));

window.bancoDeImoveisLoft = [];
console.log("Banco de dados reiniciado. Extração focada iniciada.");

function rasparPaginaFocada() {
    const cards = document.querySelectorAll('div[data-testid="card"]');
    let novos = 0;

    cards.forEach(card => {
        try {
            // 1. ID do imóvel (extraído do último segmento da URL antes da query string)
            const linkElement = card.querySelector('a');
            const link = linkElement ? linkElement.href : "";
            let id = "N/A";
            if (link.includes('?')) {
                const parts = link.split('?')[0].split('/');
                id = parts[parts.length - 1];
            }

            const textoCard = card.innerText || "";
            const linhas = textoCard.split('\n').filter(linha => linha.trim() !== "");

            // 2. Preço de venda (primeiro valor em R$ no card)
            const matchPreco = textoCard.match(/R\$\s*[\d\.]+/);
            const preco = matchPreco ? parseInt(matchPreco[0].replace(/[R\$\s\.]/g, ''), 10) : 0;

            // 3. Área útil em m²
            const matchArea = textoCard.match(/(\d+)\s*m²/);
            const area = matchArea ? parseInt(matchArea[1], 10) : 0;

            // 4. Endereço (linha logo abaixo do preço, com validação simples)
            let endereco = "N/A";
            const precoIndex = linhas.findIndex(l => l.includes('R$'));
            if (precoIndex !== -1 && precoIndex + 1 < linhas.length) {
                endereco = linhas[precoIndex + 1];
                if (endereco.includes('m²') || endereco.includes('vaga') || endereco.includes('quarto')) {
                    endereco = "N/A";
                }
            }

            // Salva apenas registros com preço e área válidos
            if (preco > 0 && area > 0) {
                window.bancoDeImoveisLoft.push({
                    ID_Loft: id,
                    Endereco: endereco,
                    Preco_Venda: preco,
                    Area_m2: area
                });
                novos++;
            }
        } catch (error) {
            // Ignora card individual com estrutura inesperada sem interromper a página
        }
    });

    console.log(`✔️ ${novos} imóveis extraídos nesta página.`);
}

async function varrerSiteFocado(paginasDesejadas) {
    console.log(`🚀 Iniciando varredura de ${paginasDesejadas} página(s)...`);

    try {
        for (let i = 0; i < paginasDesejadas; i++) {
            rasparPaginaFocada();

            const paginaAtualElemento = document.querySelector('nav[aria-label="pagination navigation"] li span');
            if (!paginaAtualElemento) break;

            const proximaPagina = parseInt(paginaAtualElemento.innerText, 10) + 1;
            const linksPaginacao = Array.from(document.querySelectorAll('nav[aria-label="pagination navigation"] li a'));
            const botaoProxima = linksPaginacao.find(a => parseInt(a.innerText, 10) === proximaPagina);

            if (botaoProxima) {
                console.log(`➡️ Indo para a página ${proximaPagina}. Aguardando 4s...`);
                botaoProxima.click();
                await esperar(4000);
            } else {
                break; // Fim da paginação disponível
            }
        }
    } catch (e) {
        console.log("🚨 A navegação foi interrompida, mas os dados já coletados serão exportados.");
    }

    console.log("🏁 Extração concluída! Baixando o arquivo CSV final...");
    baixarCSVFocado();
}

function baixarCSVFocado() {
    if (window.bancoDeImoveisLoft.length === 0) {
        console.log("Atenção: não há dados para baixar.");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,ID_Loft,Endereco,Preco_Venda,Area_m2\n";

    window.bancoDeImoveisLoft.forEach(row => {
        // Substitui vírgulas no endereço para evitar quebra de colunas no CSV
        const endLimpo = row.Endereco.replace(/,/g, ' -');
        csvContent += `${row.ID_Loft},${endLimpo},${row.Preco_Venda},${row.Area_m2}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "loft_imoveis_focado.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
}

// Para executar no Console do navegador, descomente ou rode a linha abaixo:
// varrerSiteFocado(10);
