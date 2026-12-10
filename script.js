// =====================================================
// Gerador de chaveiros e cards de personagens - NuRIA
// Versão 1.1.0
//
// Baseado no mesmo padrão do gerador de futebol.
//
// vermelho = corte
// azul     = gravação
// preto    = preenchimento opcional
//
// Recursos:
// - entrada SVG genérica
// - chaveiro ou card
// - argola opcional no card
// - identificação opcional do autor
// - nome do autor em azul, 5 mm abaixo da peça
// - preenchimento preto opcional
// - contorno automático para desenhos fragmentados
// - suporte a formas SVG comuns e <use> interno
// - nomes padronizados de download
// =====================================================


// =====================================================
// DOM
// =====================================================

const inputArquivo =
    document.getElementById("arquivoSvg");

const nomeArquivo =
    document.getElementById("nomeArquivo");

const previewArquivo =
    document.getElementById("previewArquivo");

const inputTamanho =
    document.getElementById("tamanhoPersonagem");

const valorTamanho =
    document.getElementById("valorTamanhoPersonagem");

const inputBorda =
    document.getElementById("borda");

const valorBorda =
    document.getElementById("valorBorda");

const inputFuro =
    document.getElementById("furo");

const inputEspessuraArgola =
    document.getElementById("espessuraArgola");

const inputPosicaoArgola =
    document.getElementById("posicaoArgola");

const valorPosicaoArgola =
    document.getElementById("valorPosicaoArgola");

const inputPreenchimento =
    document.getElementById("preenchimentoPreto");

const inputIdentificarAutor =
    document.getElementById("identificarAutor");

const inputNomeAutor =
    document.getElementById("nomeAutor");

const formatoChaveiro =
    document.getElementById("formatoChaveiro");

const formatoCard =
    document.getElementById("formatoCard");

const controlesChaveiro =
    document.getElementById("controlesChaveiro");

const controlesCard =
    document.getElementById("controlesCard");

const inputCardLargura =
    document.getElementById("cardLargura");

const inputCardAltura =
    document.getElementById("cardAltura");

const inputCardRaio =
    document.getElementById("cardRaio");

const inputCardMargem =
    document.getElementById("cardMargem");

const inputCardArgola =
    document.getElementById("cardArgola");

const botaoGerar =
    document.getElementById("gerarChaveiro");

const botaoBaixar =
    document.getElementById("baixar");

const mensagem =
    document.getElementById("mensagem");

const statusPathKit =
    document.getElementById("statusPathKit");

const dimensoesFinais =
    document.getElementById("dimensoesFinais");

const mesaMedicao =
    document.getElementById("mesaMedicao");

const reguaHorizontal =
    document.getElementById("reguaHorizontal");

const reguaVertical =
    document.getElementById("reguaVertical");

const areaMedicao =
    document.getElementById("areaMedicao");

const pecaPreview =
    document.getElementById("pecaPreview");

const medidasPreview =
    document.getElementById("medidasPreview");


// =====================================================
// CONFIGURAÇÕES
// =====================================================

const PATHKIT_CDN =
    "https://cdn.jsdelivr.net/npm/pathkit-wasm@1.0.0/bin/";

const PX_POR_MM = 7;

const LARGURA_REGUA_VERTICAL = 38;

const ALTURA_REGUA_HORIZONTAL = 30;

const MARGEM_PRANCHETA_MM = 6;

const ESPESSURA_CORTE_MM = 0.15;

// Arquivo final
const ESPESSURA_GRAVACAO_MM = 0.08;

// Somente prévia de tela
const ESPESSURA_GRAVACAO_PREVIEW_MM = 0.14;

const MARGEM_SVG_DOWNLOAD_MM = 2;


// =====================================================
// CONTORNO AUTOMÁTICO
// =====================================================

const COMPONENTE_MINIMO_MM = 0.45;

const PROPORCAO_CIRCULAR_MIN = 0.78;

const PROPORCAO_CIRCULAR_MAX = 1.28;

const RAIO_FALLBACK_MAX_MM = 4;


// =====================================================
// AUTOR
// =====================================================

const TAMANHO_AUTOR_MM = 2.82;

const TAMANHO_MIN_AUTOR_MM = 1.8;

const DISTANCIA_AUTOR_CORTE_MM = 5;

const MARGEM_AUTOR_LATERAL_MM = 2;


// =====================================================
// ESTADO
// =====================================================

let PathKit = null;

let pathKitPromise = null;

let svgOriginalText = "";

let nomeOriginalArquivo = "";

let nomeBaseArquivo = "personagem";

let dadosSvg = null;

let svgGerado = "";

let frameAtualizacao = null;

let geracaoAtual = 0;


// =====================================================
// UTILITÁRIOS
// =====================================================

function proximoFrame() {

    return new Promise(
        resolve =>
            requestAnimationFrame(resolve)
    );
}


function definirMensagem(
    texto,
    erro = false
) {

    mensagem.textContent = texto;

    mensagem.style.color =
        erro
            ? "#a22"
            : "#666";
}


function atualizarStatusMotor(
    texto,
    tipo = ""
) {

    statusPathKit.textContent =
        texto;

    statusPathKit.classList.remove(
        "ok",
        "erro"
    );

    if (tipo) {

        statusPathKit.classList.add(
            tipo
        );
    }
}


function formatoAtual() {

    return formatoCard.checked
        ? "card"
        : "chaveiro";
}


function cardTemArgola() {

    if (
        formatoAtual() !== "card"
    ) {

        return true;
    }

    if (!inputCardArgola) {

        return true;
    }

    return inputCardArgola.checked;
}


// =====================================================
// NOME DO ARQUIVO
// =====================================================

function normalizarSlug(texto) {

    return String(texto || "")

        .normalize("NFD")

        .replace(
            /[\u0300-\u036f]/g,
            ""
        )

        .toLowerCase()

        .replace(
            /[^a-z0-9]+/g,
            "-"
        )

        .replace(
            /^-+|-+$/g,
            ""
        )

        .replace(
            /-{2,}/g,
            "-"
        );
}


function obterNomeDesenhoArquivo(
    nomeArquivoOriginal
) {

    let nome =
        String(
            nomeArquivoOriginal || ""
        )
            .trim()
            .replace(
                /\.svg$/i,
                ""
            );


    if (!nome) {

        return "personagem";
    }


    // Remove sufixos de domínio que às vezes
    // aparecem no nome do download.

    nome =
        nome.replace(
            /[._-]*(?:www[._-]*)?svgrepo[._-]*com.*$/i,
            ""
        );

    nome =
        nome.replace(
            /[._-]*freesvg[._-]*org.*$/i,
            ""
        );

    nome =
        nome.replace(
            /[._-]*game[._-]*icons[._-]*net.*$/i,
            ""
        );

    nome =
        nome.replace(
            /[._-]*svgcrown[._-]*com.*$/i,
            ""
        );


    // Remove descrições técnicas comuns no final
    // sem apagar palavras que podem fazer parte
    // do nome real do personagem.

    const sufixos = [
        /[-_. ]+black[-_. ]*monochrome$/i,
        /[-_. ]+white[-_. ]*monochrome$/i,
        /[-_. ]+monochrome$/i,
        /[-_. ]+vector$/i,
        /[-_. ]+vectors$/i,
        /[-_. ]+icon$/i,
        /[-_. ]+icons$/i,
        /[-_. ]+svg$/i,
        /[-_. ]+download$/i
    ];


    let alterou = true;

    while (alterou) {

        alterou = false;

        for (
            const expressao
            of sufixos
        ) {

            const novo =
                nome.replace(
                    expressao,
                    ""
                );


            if (
                novo !== nome
            ) {

                nome = novo;

                alterou = true;
            }
        }
    }


    let slug =
        normalizarSlug(nome);


    // Alguns downloads já vêm prefixados
    // pela coleção.
    slug =
        slug.replace(
            /^pokemon-/,
            ""
        );


    const ignorar =
        new Set([
            "logo",
            "logos",
            "icon",
            "icons",
            "vector",
            "vectors",
            "svg",
            "download",
            "image",
            "imagem"
        ]);


    const partes =
        slug
            .split("-")
            .filter(Boolean);


    const partesLimpas =
        partes.filter(
            parte =>
                !ignorar.has(parte)
        );


    if (
        partesLimpas.length
    ) {

        slug =
            partesLimpas.join("-");
    }


    return slug || "personagem";
}


function obterAutorArquivo() {

    if (
        inputIdentificarAutor.checked
    ) {

        const nome =
            normalizarSlug(
                inputNomeAutor.value
            );


        if (nome) {

            return nome;
        }
    }


    return "aluno";
}


function gerarNomeArquivoDownload() {

    return [
        formatoAtual(),
        obterAutorArquivo(),
        nomeBaseArquivo || "personagem"
    ].join("-") + ".svg";
}


// =====================================================
// XML / SEGURANÇA
// =====================================================

function escaparXml(texto) {

    return String(texto || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}


function sanitizarSvgTexto(
    svgText
) {

    const parser =
        new DOMParser();


    const doc =
        parser.parseFromString(
            svgText,
            "image/svg+xml"
        );


    if (
        doc.querySelector(
            "parsererror"
        )
    ) {

        throw new Error(
            "O arquivo não pôde ser interpretado como SVG."
        );
    }


    const svg =
        doc.documentElement;


    if (
        !svg ||
        svg.tagName.toLowerCase() !==
            "svg"
    ) {

        throw new Error(
            "O arquivo selecionado não possui um elemento SVG válido."
        );
    }


    doc.querySelectorAll(
        "script,foreignObject,iframe,object,embed"
    )
        .forEach(
            elemento =>
                elemento.remove()
        );


    doc.querySelectorAll("*")
        .forEach(
            elemento => {

                for (
                    const atributo
                    of Array.from(
                        elemento.attributes
                    )
                ) {

                    const nome =
                        atributo.name
                            .toLowerCase();


                    const valor =
                        String(
                            atributo.value ||
                            ""
                        )
                            .trim()
                            .toLowerCase();


                    if (
                        nome.startsWith("on")
                    ) {

                        elemento.removeAttribute(
                            atributo.name
                        );

                        continue;
                    }


                    if (
                        (
                            nome === "href" ||
                            nome === "xlink:href"
                        ) &&
                        valor.startsWith(
                            "javascript:"
                        )
                    ) {

                        elemento.removeAttribute(
                            atributo.name
                        );
                    }
                }
            }
        );


    return new XMLSerializer()
        .serializeToString(
            svg
        );
}


// =====================================================
// AUTOR
// =====================================================

function obterNomeAutor() {

    if (
        !inputIdentificarAutor.checked
    ) {

        return "";
    }


    return inputNomeAutor.value
        .trim()
        .replace(
            /\s+/g,
            " "
        );
}


const canvasMedicaoTexto =
    document.createElement("canvas");


const contextoMedicaoTexto =
    canvasMedicaoTexto.getContext("2d");


function calcularFonteAutor(
    texto,
    larguraDisponivelMm
) {

    if (!texto) {

        return TAMANHO_AUTOR_MM;
    }


    contextoMedicaoTexto.font =
        "10.67px Arial";


    const larguraPx =
        contextoMedicaoTexto
            .measureText(texto)
            .width;


    const larguraMm =
        larguraPx *
        25.4 /
        96;


    if (
        larguraMm <=
        larguraDisponivelMm
    ) {

        return TAMANHO_AUTOR_MM;
    }


    return Math.max(
        TAMANHO_MIN_AUTOR_MM,
        TAMANHO_AUTOR_MM *
        larguraDisponivelMm /
        larguraMm
    );
}


function dadosAutor(
    bounds
) {

    const nome =
        obterNomeAutor();


    if (!nome) {

        return null;
    }


    const tamanhoFonte =
        calcularFonteAutor(
            nome,
            Math.max(
                1,
                bounds.width -
                MARGEM_AUTOR_LATERAL_MM *
                2
            )
        );


    return {
        nome,

        x:
            bounds.minX +
            bounds.width /
            2,

        y:
            bounds.maxY +
            DISTANCIA_AUTOR_CORTE_MM,

        tamanhoFonte
    };
}


function markupAutor(
    bounds
) {

    const dados =
        dadosAutor(
            bounds
        );


    if (!dados) {

        return "";
    }


    return `
<text
    id="autor"
    x="${dados.x}"
    y="${dados.y}"
    fill="#0000FF"
    stroke="none"
    font-family="Arial, Helvetica, sans-serif"
    font-size="${dados.tamanhoFonte}"
    text-anchor="middle"
    dominant-baseline="hanging"
>${escaparXml(dados.nome)}</text>
    `.trim();
}


function boundsVisual(
    bounds
) {

    const autor =
        dadosAutor(
            bounds
        );


    if (!autor) {

        return {
            ...bounds
        };
    }


    const maxY =
        autor.y +
        autor.tamanhoFonte +
        1;


    return {
        minX:
            bounds.minX,

        minY:
            bounds.minY,

        maxX:
            bounds.maxX,

        maxY,

        width:
            bounds.width,

        height:
            maxY -
            bounds.minY
    };
}


// =====================================================
// CORES
// =====================================================

function corNormalizada(
    valor
) {

    return String(valor || "")
        .trim()
        .toLowerCase()
        .replace(
            /\s+/g,
            ""
        );
}


function corNenhuma(
    valor
) {

    const v =
        corNormalizada(
            valor
        );


    return (
        !v ||
        v === "none" ||
        v === "transparent" ||
        v === "rgba(0,0,0,0)"
    );
}


// =====================================================
// DEDUPLICAÇÃO
// =====================================================

function normalizarPathString(
    d
) {

    return String(d || "")
        .replace(
            /\s+/g,
            " "
        )
        .trim();
}


function adicionarPathUnico(
    lista,
    vistos,
    d
) {

    const chave =
        normalizarPathString(
            d
        );


    if (!chave) {

        return;
    }


    if (
        vistos.has(
            chave
        )
    ) {

        return;
    }


    vistos.add(
        chave
    );

    lista.push(
        d
    );
}


// =====================================================
// PATHKIT
// =====================================================

async function inicializarPathKit() {

    if (PathKit) {

        return PathKit;
    }


    if (pathKitPromise) {

        return pathKitPromise;
    }


    atualizarStatusMotor(
        "Carregando motor vetorial..."
    );


    if (
        typeof PathKitInit !==
        "function"
    ) {

        throw new Error(
            "PathKit não foi carregado."
        );
    }


    pathKitPromise =
        PathKitInit({
            locateFile:
                file =>
                    PATHKIT_CDN +
                    file
        });


    try {

        PathKit =
            await pathKitPromise;


        atualizarStatusMotor(
            "Motor vetorial pronto",
            "ok"
        );


        return PathKit;
    }

    catch (erro) {

        pathKitPromise =
            null;


        atualizarStatusMotor(
            "Falha no motor vetorial",
            "erro"
        );


        throw erro;
    }
}


// =====================================================
// ELEMENTOS SVG
// =====================================================

function numeroAtributo(
    elemento,
    nome,
    padrao = 0
) {

    const valor =
        parseFloat(
            elemento.getAttribute(
                nome
            )
        );


    return Number.isFinite(
        valor
    )
        ? valor
        : padrao;
}


function pontosSvg(
    valor
) {

    if (!valor) {

        return [];
    }


    const numeros =
        valor
            .trim()
            .split(/[\s,]+/)
            .map(Number)
            .filter(
                Number.isFinite
            );


    const pontos =
        [];


    for (
        let i = 0;
        i + 1 < numeros.length;
        i += 2
    ) {

        pontos.push({
            x:
                numeros[i],

            y:
                numeros[i + 1]
        });
    }


    return pontos;
}


function criarPathPorD(
    d
) {

    if (!d) {

        return null;
    }


    return PathKit.FromSVGString(
        d
    );
}


function criarPathElemento(
    elemento
) {

    const tag =
        elemento.tagName
            .toLowerCase();


    if (
        tag === "path"
    ) {

        return criarPathPorD(
            elemento.getAttribute(
                "d"
            )
        );
    }


    if (
        tag === "circle"
    ) {

        const cx =
            numeroAtributo(
                elemento,
                "cx"
            );

        const cy =
            numeroAtributo(
                elemento,
                "cy"
            );

        const r =
            numeroAtributo(
                elemento,
                "r"
            );


        return criarPathPorD(`
            M ${cx-r} ${cy}
            A ${r} ${r} 0 1 0 ${cx+r} ${cy}
            A ${r} ${r} 0 1 0 ${cx-r} ${cy}
            Z
        `);
    }


    if (
        tag === "ellipse"
    ) {

        const cx =
            numeroAtributo(
                elemento,
                "cx"
            );

        const cy =
            numeroAtributo(
                elemento,
                "cy"
            );

        const rx =
            numeroAtributo(
                elemento,
                "rx"
            );

        const ry =
            numeroAtributo(
                elemento,
                "ry"
            );


        return criarPathPorD(`
            M ${cx-rx} ${cy}
            A ${rx} ${ry} 0 1 0 ${cx+rx} ${cy}
            A ${rx} ${ry} 0 1 0 ${cx-rx} ${cy}
            Z
        `);
    }


    if (
        tag === "rect"
    ) {

        const x =
            numeroAtributo(
                elemento,
                "x"
            );

        const y =
            numeroAtributo(
                elemento,
                "y"
            );

        const w =
            numeroAtributo(
                elemento,
                "width"
            );

        const h =
            numeroAtributo(
                elemento,
                "height"
            );

        const rx =
            Math.max(
                0,
                numeroAtributo(
                    elemento,
                    "rx"
                )
            );

        const ryAtributo =
            numeroAtributo(
                elemento,
                "ry",
                rx
            );

        const ry =
            Math.max(
                0,
                ryAtributo
            );


        if (
            rx > 0 ||
            ry > 0
        ) {

            const raioX =
                Math.min(
                    rx || ry,
                    w / 2
                );

            const raioY =
                Math.min(
                    ry || rx,
                    h / 2
                );


            return criarPathPorD(`
                M ${x+raioX} ${y}
                L ${x+w-raioX} ${y}
                A ${raioX} ${raioY} 0 0 1 ${x+w} ${y+raioY}
                L ${x+w} ${y+h-raioY}
                A ${raioX} ${raioY} 0 0 1 ${x+w-raioX} ${y+h}
                L ${x+raioX} ${y+h}
                A ${raioX} ${raioY} 0 0 1 ${x} ${y+h-raioY}
                L ${x} ${y+raioY}
                A ${raioX} ${raioY} 0 0 1 ${x+raioX} ${y}
                Z
            `);
        }


        return criarPathPorD(`
            M ${x} ${y}
            L ${x+w} ${y}
            L ${x+w} ${y+h}
            L ${x} ${y+h}
            Z
        `);
    }


    if (
        tag === "line"
    ) {

        const x1 =
            numeroAtributo(
                elemento,
                "x1"
            );

        const y1 =
            numeroAtributo(
                elemento,
                "y1"
            );

        const x2 =
            numeroAtributo(
                elemento,
                "x2"
            );

        const y2 =
            numeroAtributo(
                elemento,
                "y2"
            );


        return criarPathPorD(`
            M ${x1} ${y1}
            L ${x2} ${y2}
        `);
    }


    if (
        tag === "polygon" ||
        tag === "polyline"
    ) {

        const pontos =
            pontosSvg(
                elemento.getAttribute(
                    "points"
                )
            );


        if (
            !pontos.length
        ) {

            return null;
        }


        let d =
            `M ${pontos[0].x} ${pontos[0].y}`;


        for (
            let i = 1;
            i < pontos.length;
            i++
        ) {

            d +=
                ` L ${pontos[i].x} ${pontos[i].y}`;
        }


        if (
            tag === "polygon"
        ) {

            d +=
                " Z";
        }


        return criarPathPorD(
            d
        );
    }


    return null;
}


// =====================================================
// EXPANSÃO DE <use>
// =====================================================

function encontrarPorIdNoSvg(
    root,
    id
) {

    if (!id) {

        return null;
    }


    const candidatos =
        root.querySelectorAll(
            "[id]"
        );


    for (
        const candidato
        of candidatos
    ) {

        if (
            candidato.id ===
            id
        ) {

            return candidato;
        }
    }


    return null;
}


function expandirUses(
    root
) {

    for (
        let rodada = 0;
        rodada < 8;
        rodada++
    ) {

        const uses =
            Array.from(
                root.querySelectorAll(
                    "use"
                )
            );


        if (
            !uses.length
        ) {

            break;
        }


        let substituidos =
            0;


        for (
            const use
            of uses
        ) {

            const href =
                use.getAttribute(
                    "href"
                ) ||
                use.getAttribute(
                    "xlink:href"
                );


            if (
                !href ||
                !href.startsWith("#")
            ) {

                continue;
            }


            const referencia =
                encontrarPorIdNoSvg(
                    root,
                    href.slice(1)
                );


            if (!referencia) {

                continue;
            }


            const grupo =
                document.createElementNS(
                    "http://www.w3.org/2000/svg",
                    "g"
                );


            const x =
                numeroAtributo(
                    use,
                    "x"
                );

            const y =
                numeroAtributo(
                    use,
                    "y"
                );


            const transformUse =
                use.getAttribute(
                    "transform"
                ) ||
                "";


            const partesTransform =
                [];


            if (
                x !== 0 ||
                y !== 0
            ) {

                partesTransform.push(
                    `translate(${x} ${y})`
                );
            }


            if (
                transformUse
            ) {

                partesTransform.push(
                    transformUse
                );
            }


            if (
                partesTransform.length
            ) {

                grupo.setAttribute(
                    "transform",
                    partesTransform.join(
                        " "
                    )
                );
            }


            const atributosEstilo = [
                "fill",
                "stroke",
                "color",
                "opacity",
                "fill-opacity",
                "stroke-opacity",
                "stroke-width",
                "stroke-linejoin",
                "stroke-linecap",
                "style",
                "class"
            ];


            for (
                const nomeAtributo
                of atributosEstilo
            ) {

                if (
                    use.hasAttribute(
                        nomeAtributo
                    )
                ) {

                    grupo.setAttribute(
                        nomeAtributo,
                        use.getAttribute(
                            nomeAtributo
                        )
                    );
                }
            }


            if (
                referencia.tagName
                    .toLowerCase() ===
                "symbol"
            ) {

                for (
                    const filho
                    of Array.from(
                        referencia.children
                    )
                ) {

                    grupo.appendChild(
                        filho.cloneNode(
                            true
                        )
                    );
                }
            }

            else {

                const clone =
                    referencia.cloneNode(
                        true
                    );


                clone.removeAttribute(
                    "id"
                );


                grupo.appendChild(
                    clone
                );
            }


            use.replaceWith(
                grupo
            );


            substituidos++;
        }


        if (
            substituidos === 0
        ) {

            break;
        }
    }
}


// =====================================================
// FILL RULE
// =====================================================

function aplicarFillRule(
    path,
    elemento
) {

    if (!path) {

        return;
    }


    try {

        const estilo =
            getComputedStyle(
                elemento
            );


        const regra =
            (
                estilo.fillRule ||
                elemento.getAttribute(
                    "fill-rule"
                ) ||
                ""
            )
                .trim()
                .toLowerCase();


        if (
            regra === "evenodd" &&
            PathKit.FillType &&
            PathKit.FillType.EVENODD !==
                undefined
        ) {

            path.setFillType(
                PathKit.FillType.EVENODD
            );
        }

        else if (
            PathKit.FillType &&
            PathKit.FillType.WINDING !==
                undefined
        ) {

            path.setFillType(
                PathKit.FillType.WINDING
            );
        }
    }

    catch {

        // Mantém o padrão do PathKit.
    }
}


// =====================================================
// MATRIZES
// =====================================================

function matrizRelativa(
    root,
    elemento
) {

    try {

        const rootCTM =
            root.getCTM();


        const elementCTM =
            elemento.getCTM();


        if (
            !rootCTM ||
            !elementCTM
        ) {

            throw new Error(
                "CTM indisponível"
            );
        }


        const a =
            rootCTM
                .inverse()
                .multiply(
                    elementCTM
                );


        return [
            a.a,
            a.c,
            a.e,

            a.b,
            a.d,
            a.f,

            0,
            0,
            1
        ];
    }

    catch {

        return [
            1, 0, 0,
            0, 1, 0,
            0, 0, 1
        ];
    }
}


// =====================================================
// BOOLEANAS
// =====================================================

function opNovo(
    a,
    b,
    op
) {

    if (
        typeof PathKit.MakeFromOp ===
        "function"
    ) {

        const resultado =
            PathKit.MakeFromOp(
                a,
                b,
                op
            );


        if (resultado) {

            return resultado;
        }
    }


    const resultado =
        a.copy();


    const ok =
        resultado.op(
            b,
            op
        );


    if (
        ok === false
    ) {

        resultado.delete();

        throw new Error(
            "Falha em uma operação geométrica."
        );
    }


    return resultado;
}


function unirNoAcumulador(
    acumulado,
    geometria
) {

    if (!acumulado) {

        return geometria.copy();
    }


    const novo =
        opNovo(
            acumulado,
            geometria,
            PathKit.PathOp.UNION
        );


    acumulado.delete();


    return novo;
}


// =====================================================
// REGIÕES DE COR
// =====================================================

function subtrairAreaDasRegioes(
    regioes,
    area,
    preservarCor = null
) {

    const entradas =
        Array.from(
            regioes.entries()
        );


    for (
        const [cor, path]
        of entradas
    ) {

        if (
            preservarCor !==
                null &&
            cor ===
                preservarCor
        ) {

            continue;
        }


        const novo =
            opNovo(
                path,
                area,
                PathKit.PathOp.DIFFERENCE
            );


        path.delete();


        regioes.set(
            cor,
            novo
        );
    }
}


function adicionarAreaNaCor(
    regioes,
    cor,
    area
) {

    const existente =
        regioes.get(
            cor
        );


    if (!existente) {

        regioes.set(
            cor,
            area.copy()
        );

        return;
    }


    const novo =
        opNovo(
            existente,
            area,
            PathKit.PathOp.UNION
        );


    existente.delete();


    regioes.set(
        cor,
        novo
    );
}


// =====================================================
// VISIBILIDADE
// =====================================================

function elementoIgnorado(
    elemento
) {

    return Boolean(
        elemento.closest(
            "defs,clipPath,mask,symbol,marker,pattern"
        )
    );
}


function estiloVisivel(
    estilo
) {

    if (
        estilo.display ===
        "none"
    ) {

        return false;
    }


    if (
        estilo.visibility ===
        "hidden"
    ) {

        return false;
    }


    const opacity =
        parseFloat(
            estilo.opacity
        );


    if (
        Number.isFinite(
            opacity
        ) &&
        opacity <= 0
    ) {

        return false;
    }


    return true;
}


function possuiFill(
    estilo
) {

    const fillOpacity =
        parseFloat(
            estilo.fillOpacity
        );


    return (
        !corNenhuma(
            estilo.fill
        ) &&
        (
            !Number.isFinite(
                fillOpacity
            ) ||
            fillOpacity > 0
        )
    );
}


function possuiStroke(
    estilo
) {

    const strokeOpacity =
        parseFloat(
            estilo.strokeOpacity
        );


    const largura =
        parseFloat(
            estilo.strokeWidth
        );


    return (
        !corNenhuma(
            estilo.stroke
        ) &&
        (
            !Number.isFinite(
                strokeOpacity
            ) ||
            strokeOpacity > 0
        ) &&
        Number.isFinite(
            largura
        ) &&
        largura > 0
    );
}


// =====================================================
// SVG -> GEOMETRIA
// =====================================================

function svgParaGeometriasPathKit(
    svgText
) {

    const suporte =
        document.createElement(
            "div"
        );


    suporte.style.position =
        "fixed";

    suporte.style.left =
        "-100000px";

    suporte.style.top =
        "0";

    suporte.style.width =
        "1200px";

    suporte.style.height =
        "1200px";

    suporte.style.opacity =
        "0";

    suporte.style.pointerEvents =
        "none";

    suporte.style.overflow =
        "hidden";


    suporte.innerHTML =
        svgText;


    document.body.appendChild(
        suporte
    );


    const root =
        suporte.querySelector(
            "svg"
        );


    if (!root) {

        suporte.remove();


        throw new Error(
            "SVG sem elemento raiz."
        );
    }


    expandirUses(
        root
    );


    const viewBoxRaw =
        root.getAttribute(
            "viewBox"
        );


    if (!viewBoxRaw) {

        suporte.remove();


        throw new Error(
            "O SVG não possui viewBox."
        );
    }


    const viewBox =
        viewBoxRaw
            .trim()
            .split(/[\s,]+/)
            .map(Number);


    if (
        viewBox.length !== 4 ||
        viewBox.some(
            valor =>
                !Number.isFinite(
                    valor
                )
        )
    ) {

        suporte.remove();


        throw new Error(
            "O viewBox do SVG é inválido."
        );
    }


    root.setAttribute(
        "width",
        `${Math.abs(viewBox[2])}px`
    );


    root.setAttribute(
        "height",
        `${Math.abs(viewBox[3])}px`
    );


    root.getBoundingClientRect();


    const elementos =
        Array.from(
            root.querySelectorAll(
                "path,circle,ellipse,rect,line,polygon,polyline"
            )
        );


    if (
        !elementos.length
    ) {

        suporte.remove();


        throw new Error(
            "O SVG não contém formas vetoriais suportadas."
        );
    }


    let completo =
        null;


    const regioesCor =
        new Map();


    const partesStroke =
        [];


    const strokesVistos =
        new Set();


    try {

        for (
            const elemento
            of elementos
        ) {

            if (
                elementoIgnorado(
                    elemento
                )
            ) {

                continue;
            }


            const estilo =
                getComputedStyle(
                    elemento
                );


            if (
                !estiloVisivel(
                    estilo
                )
            ) {

                continue;
            }


            const temFill =
                possuiFill(
                    estilo
                );


            const temStroke =
                possuiStroke(
                    estilo
                );


            if (
                !temFill &&
                !temStroke
            ) {

                continue;
            }


            const base =
                criarPathElemento(
                    elemento
                );


            if (!base) {

                continue;
            }


            aplicarFillRule(
                base,
                elemento
            );


            const matriz =
                matrizRelativa(
                    root,
                    elemento
                );


            try {

                // =================================
                // FILL
                // =================================

                if (
                    temFill
                ) {

                    const areaFill =
                        base.copy();


                    areaFill.transform(
                        matriz
                    );


                    completo =
                        unirNoAcumulador(
                            completo,
                            areaFill
                        );


                    const corFill =
                        corNormalizada(
                            estilo.fill
                        );


                    // Respeita a ordem de pintura:
                    // a área atual recorta regiões
                    // de cores anteriores.

                    subtrairAreaDasRegioes(
                        regioesCor,
                        areaFill,
                        temStroke
                            ? null
                            : corFill
                    );


                    // Fill + stroke:
                    // o contorno de gravação virá
                    // do stroke original.
                    if (
                        !temStroke
                    ) {

                        adicionarAreaNaCor(
                            regioesCor,
                            corFill,
                            areaFill
                        );
                    }


                    areaFill.delete();
                }


                // =================================
                // STROKE
                // =================================

                if (
                    temStroke
                ) {

                    const largura =
                        parseFloat(
                            estilo.strokeWidth
                        );


                    // Linha central original
                    // usada para gravação.

                    const linha =
                        base.copy();


                    linha.transform(
                        matriz
                    );


                    adicionarPathUnico(
                        partesStroke,
                        strokesVistos,
                        linha.toSVGString()
                    );


                    linha.delete();


                    // Área física do stroke
                    // usada na silhueta do corte.

                    const areaStroke =
                        base.copy();


                    areaStroke.stroke({
                        width:
                            largura,

                        join:
                            PathKit
                                .StrokeJoin
                                .ROUND,

                        cap:
                            PathKit
                                .StrokeCap
                                .ROUND,

                        res_scale:
                            2
                    });


                    areaStroke.transform(
                        matriz
                    );


                    completo =
                        unirNoAcumulador(
                            completo,
                            areaStroke
                        );


                    areaStroke.delete();
                }
            }

            finally {

                base.delete();
            }
        }


        if (!completo) {

            throw new Error(
                "Nenhuma geometria vetorial utilizável foi encontrada no SVG."
            );
        }


        completo.simplify();


        const partesFill =
            [];


        const fillsVistos =
            new Set();


        for (
            const path
            of regioesCor.values()
        ) {

            try {

                path.simplify();


                adicionarPathUnico(
                    partesFill,
                    fillsVistos,
                    path.toSVGString()
                );
            }

            finally {

                path.delete();
            }
        }


        regioesCor.clear();


        let preenchimentos =
            null;


        let tracos =
            null;


        if (
            partesFill.length
        ) {

            preenchimentos =
                PathKit.FromSVGString(
                    partesFill.join(
                        " "
                    )
                );
        }


        if (
            partesStroke.length
        ) {

            tracos =
                PathKit.FromSVGString(
                    partesStroke.join(
                        " "
                    )
                );
        }


        return {
            completo,
            preenchimentos,
            tracos
        };
    }

    catch (erro) {

        if (
            completo
        ) {

            completo.delete();
        }


        for (
            const path
            of regioesCor.values()
        ) {

            try {

                path.delete();
            }

            catch {

                // Ignora limpeza secundária.
            }
        }


        regioesCor.clear();


        throw erro;
    }

    finally {

        suporte.remove();
    }
}


// =====================================================
// DADOS BASE
// =====================================================

function prepararDadosSvg(
    svgText
) {

    const geo =
        svgParaGeometriasPathKit(
            svgText
        );


    const resultado = {
        dCompleto:
            geo.completo
                .toSVGString(),

        dPreenchimentos:
            geo.preenchimentos
                ? geo.preenchimentos
                    .toSVGString()
                : "",

        dTracos:
            geo.tracos
                ? geo.tracos
                    .toSVGString()
                : ""
    };


    geo.completo.delete();


    if (
        geo.preenchimentos
    ) {

        geo.preenchimentos.delete();
    }


    if (
        geo.tracos
    ) {

        geo.tracos.delete();
    }


    return resultado;
}


// =====================================================
// TRANSFORMAÇÃO
// =====================================================

function pathsOriginais(
    dados
) {

    return {
        completo:
            PathKit.FromSVGString(
                dados.dCompleto
            ),

        preenchimentos:
            dados.dPreenchimentos
                ? PathKit.FromSVGString(
                    dados.dPreenchimentos
                )
                : null,

        tracos:
            dados.dTracos
                ? PathKit.FromSVGString(
                    dados.dTracos
                )
                : null
    };
}


function transformarConjunto(
    conjunto,
    matriz
) {

    conjunto.completo.transform(
        matriz
    );


    if (
        conjunto.preenchimentos
    ) {

        conjunto.preenchimentos
            .transform(
                matriz
            );
    }


    if (
        conjunto.tracos
    ) {

        conjunto.tracos
            .transform(
                matriz
            );
    }


    return conjunto;
}


// =====================================================
// DESENHO PARA CHAVEIRO
// =====================================================

function criarDesenhoChaveiro(
    dados,
    alturaMm
) {

    const conjunto =
        pathsOriginais(
            dados
        );


    const b =
        conjunto.completo
            .computeTightBounds();


    const altura =
        b.fBottom -
        b.fTop;


    if (
        altura <= 0
    ) {

        conjunto.completo.delete();

        if (
            conjunto.preenchimentos
        ) {
            conjunto.preenchimentos.delete();
        }

        if (
            conjunto.tracos
        ) {
            conjunto.tracos.delete();
        }


        throw new Error(
            "Não foi possível determinar o tamanho do desenho."
        );
    }


    const escala =
        alturaMm /
        altura;


    const cx =
        (
            b.fLeft +
            b.fRight
        ) /
        2;


    const cy =
        (
            b.fTop +
            b.fBottom
        ) /
        2;


    return transformarConjunto(
        conjunto,
        [
            escala,
            0,
            -cx * escala,

            0,
            escala,
            -cy * escala,

            0,
            0,
            1
        ]
    );
}


// =====================================================
// DESENHO PARA CARD
// =====================================================

function criarDesenhoCard(
    dados,
    larguraCard,
    alturaCard,
    margem
) {

    const conjunto =
        pathsOriginais(
            dados
        );


    const b =
        conjunto.completo
            .computeTightBounds();


    const larguraOriginal =
        b.fRight -
        b.fLeft;


    const alturaOriginal =
        b.fBottom -
        b.fTop;


    if (
        larguraOriginal <= 0 ||
        alturaOriginal <= 0
    ) {

        conjunto.completo.delete();

        if (
            conjunto.preenchimentos
        ) {
            conjunto.preenchimentos.delete();
        }

        if (
            conjunto.tracos
        ) {
            conjunto.tracos.delete();
        }


        throw new Error(
            "Não foi possível determinar o tamanho do desenho."
        );
    }


    const larguraDisponivel =
        Math.max(
            1,
            larguraCard -
            margem *
            2
        );


    const alturaDisponivel =
        Math.max(
            1,
            alturaCard -
            margem *
            2
        );


    const escala =
        Math.min(
            larguraDisponivel /
            larguraOriginal,

            alturaDisponivel /
            alturaOriginal
        );


    const cx =
        (
            b.fLeft +
            b.fRight
        ) /
        2;


    const cy =
        (
            b.fTop +
            b.fBottom
        ) /
        2;


    return transformarConjunto(
        conjunto,
        [
            escala,
            0,
            -cx * escala,

            0,
            escala,
            -cy * escala,

            0,
            0,
            1
        ]
    );
}


// =====================================================
// EXPAND
// =====================================================

function expandirPath(
    original,
    distancia
) {

    const stroke =
        original.copy();


    stroke.stroke({
        width:
            distancia *
            2,

        join:
            PathKit
                .StrokeJoin
                .ROUND,

        cap:
            PathKit
                .StrokeCap
                .ROUND,

        res_scale:
            2
    });


    const resultado =
        opNovo(
            original,
            stroke,
            PathKit.PathOp.UNION
        );


    stroke.delete();


    resultado.simplify();


    return resultado;
}


// =====================================================
// CONTORNOS
// =====================================================

function separarContornos(
    cmds
) {

    const resultado =
        [];


    let atual =
        [];


    for (
        const cmd
        of cmds
    ) {

        if (
            cmd[0] ===
            PathKit.MOVE_VERB &&
            atual.length
        ) {

            resultado.push(
                atual
            );

            atual =
                [];
        }


        atual.push(
            cmd
        );


        if (
            cmd[0] ===
            PathKit.CLOSE_VERB
        ) {

            resultado.push(
                atual
            );

            atual =
                [];
        }
    }


    if (
        atual.length
    ) {

        resultado.push(
            atual
        );
    }


    return resultado;
}


function removerHoles(
    path
) {

    const contornos =
        separarContornos(
            path.toCmds()
        );


    let acumulado =
        null;


    for (
        const comandos
        of contornos
    ) {

        const p =
            PathKit.FromCmds(
                comandos
            );


        if (!p) {

            continue;
        }


        if (
            PathKit.FillType &&
            PathKit.FillType.WINDING !==
                undefined
        ) {

            p.setFillType(
                PathKit.FillType.WINDING
            );
        }


        acumulado =
            unirNoAcumulador(
                acumulado,
                p
            );


        p.delete();
    }


    return acumulado ||
        path.copy();
}


// =====================================================
// DETECÇÃO DE ILHAS
// =====================================================

function contarComponentesSignificativos(
    path
) {

    const contornos =
        separarContornos(
            path.toCmds()
        );


    let quantidade =
        0;


    for (
        const comandos
        of contornos
    ) {

        let p =
            null;


        try {

            p =
                PathKit.FromCmds(
                    comandos
                );


            if (!p) {

                continue;
            }


            const b =
                p.computeTightBounds();


            const largura =
                b.fRight -
                b.fLeft;


            const altura =
                b.fBottom -
                b.fTop;


            if (
                largura >=
                    COMPONENTE_MINIMO_MM &&
                altura >=
                    COMPONENTE_MINIMO_MM
            ) {

                quantidade++;
            }
        }

        finally {

            if (
                p
            ) {

                p.delete();
            }
        }
    }


    return quantidade;
}


// =====================================================
// FORMAS
// =====================================================

function criarCirculo(
    cx,
    cy,
    raio
) {

    return PathKit.FromSVGString(`
        M ${cx-raio} ${cy}
        A ${raio} ${raio} 0 1 0 ${cx+raio} ${cy}
        A ${raio} ${raio} 0 1 0 ${cx-raio} ${cy}
        Z
    `);
}


function criarElipse(
    cx,
    cy,
    rx,
    ry
) {

    return PathKit.FromSVGString(`
        M ${cx-rx} ${cy}
        A ${rx} ${ry} 0 1 0 ${cx+rx} ${cy}
        A ${rx} ${ry} 0 1 0 ${cx-rx} ${cy}
        Z
    `);
}


function criarRetanguloArredondado(
    x,
    y,
    largura,
    altura,
    raio
) {

    const r =
        Math.max(
            0,
            Math.min(
                raio,
                largura /
                2,
                altura /
                2
            )
        );


    if (
        r <= 0
    ) {

        return PathKit.FromSVGString(`
            M ${x} ${y}
            L ${x+largura} ${y}
            L ${x+largura} ${y+altura}
            L ${x} ${y+altura}
            Z
        `);
    }


    return PathKit.FromSVGString(`
        M ${x+r} ${y}
        L ${x+largura-r} ${y}
        A ${r} ${r} 0 0 1 ${x+largura} ${y+r}
        L ${x+largura} ${y+altura-r}
        A ${r} ${r} 0 0 1 ${x+largura-r} ${y+altura}
        L ${x+r} ${y+altura}
        A ${r} ${r} 0 0 1 ${x} ${y+altura-r}
        L ${x} ${y+r}
        A ${r} ${r} 0 0 1 ${x+r} ${y}
        Z
    `);
}


function criarCard(
    largura,
    altura,
    raio
) {

    return criarRetanguloArredondado(
        -largura /
            2,

        -altura /
            2,

        largura,
        altura,
        raio
    );
}


// =====================================================
// FALLBACK DE CONTORNO
// =====================================================

function criarContornoAutomatico(
    desenho,
    margem
) {

    const b =
        desenho.computeTightBounds();


    const larguraDesenho =
        b.fRight -
        b.fLeft;


    const alturaDesenho =
        b.fBottom -
        b.fTop;


    const cx =
        (
            b.fLeft +
            b.fRight
        ) /
        2;


    const cy =
        (
            b.fTop +
            b.fBottom
        ) /
        2;


    const largura =
        larguraDesenho +
        margem *
        2;


    const altura =
        alturaDesenho +
        margem *
        2;


    const proporcao =
        larguraDesenho /
        alturaDesenho;


    if (
        proporcao >=
            PROPORCAO_CIRCULAR_MIN &&
        proporcao <=
            PROPORCAO_CIRCULAR_MAX
    ) {

        return criarElipse(
            cx,
            cy,
            largura /
            2,
            altura /
            2
        );
    }


    const raio =
        Math.min(
            RAIO_FALLBACK_MAX_MM,
            Math.min(
                largura,
                altura
            ) *
            0.12
        );


    return criarRetanguloArredondado(
        cx -
        largura /
        2,

        cy -
        altura /
        2,

        largura,
        altura,
        raio
    );
}


function gerarBaseCorteChaveiro(
    desenho,
    margem
) {

    let expandido =
        null;


    let semHoles =
        null;


    try {

        expandido =
            expandirPath(
                desenho,
                margem
            );


        semHoles =
            removerHoles(
                expandido
            );


        const componentes =
            contarComponentesSignificativos(
                semHoles
            );


        if (
            componentes <= 1
        ) {

            return {
                path:
                    semHoles.copy(),

                automatico:
                    false,

                componentes
            };
        }


        return {
            path:
                criarContornoAutomatico(
                    desenho,
                    margem
                ),

            automatico:
                true,

            componentes
        };
    }

    finally {

        if (
            semHoles
        ) {

            semHoles.delete();
        }


        if (
            expandido
        ) {

            expandido.delete();
        }
    }
}


// =====================================================
// ARGOLA
// =====================================================

const contextoHitTest =
    document
        .createElement(
            "canvas"
        )
        .getContext(
            "2d"
        );


function encontrarTopoNoX(
    path,
    x
) {

    const b =
        path.computeTightBounds();


    const path2D =
        path.toPath2D();


    const inicio =
        b.fTop -
        (
            b.fBottom -
            b.fTop
        );


    const fim =
        b.fBottom;


    for (
        let i = 0;
        i <= 600;
        i++
    ) {

        const y =
            inicio +
            (
                fim -
                inicio
            ) *
            i /
            600;


        if (
            contextoHitTest
                .isPointInPath(
                    path2D,
                    x,
                    y,
                    "nonzero"
                )
        ) {

            return y;
        }
    }


    return b.fTop;
}


function encontrarTopoSuave(
    path,
    percentual
) {

    const b =
        path.computeTightBounds();


    const largura =
        b.fRight -
        b.fLeft;


    const x =
        b.fLeft +
        largura *
        percentual;


    let total =
        0;


    let pesoTotal =
        0;


    for (
        let i = -4;
        i <= 4;
        i++
    ) {

        const peso =
            1 -
            Math.abs(i) /
            5;


        const xx =
            x +
            i *
            largura *
            0.006;


        total +=
            encontrarTopoNoX(
                path,
                xx
            ) *
            peso;


        pesoTotal +=
            peso;
    }


    return {
        x,

        y:
            total /
            pesoTotal
    };
}


function adicionarArgola(
    base,
    holeDiameter,
    holeThickness,
    percentual
) {

    const ponto =
        encontrarTopoSuave(
            base,
            percentual
        );


    const raioInterno =
        holeDiameter /
        2;


    const raioExterno =
        raioInterno +
        holeThickness;


    const sobreposicao =
        Math.max(
            0.6,
            holeThickness
        );


    const cy =
        ponto.y -
        raioExterno +
        sobreposicao;


    const externo =
        criarCirculo(
            ponto.x,
            cy,
            raioExterno
        );


    const unido =
        opNovo(
            base,
            externo,
            PathKit.PathOp.UNION
        );


    externo.delete();


    const interno =
        criarCirculo(
            ponto.x,
            cy,
            raioInterno
        );


    const final =
        opNovo(
            unido,
            interno,
            PathKit.PathOp.DIFFERENCE
        );


    unido.delete();

    interno.delete();


    final.simplify();


    return final;
}


// =====================================================
// BOUNDS
// =====================================================

function boundsPath(
    path
) {

    const b =
        path.computeTightBounds();


    return {
        minX:
            b.fLeft,

        minY:
            b.fTop,

        maxX:
            b.fRight,

        maxY:
            b.fBottom,

        width:
            b.fRight -
            b.fLeft,

        height:
            b.fBottom -
            b.fTop
    };
}


// =====================================================
// GRAVAÇÃO
// =====================================================

function markupGravacao(
    dPreenchimentos,
    dTracos,
    preto,
    espessura
) {

    const partes =
        [];


    if (
        dTracos
    ) {

        partes.push(`
<path
    d="${dTracos}"
    fill="none"
    stroke="#0000FF"
    stroke-width="${espessura}"
    stroke-linejoin="round"
    stroke-linecap="round"
/>
        `);
    }


    if (
        dPreenchimentos
    ) {

        partes.push(`
<path
    d="${dPreenchimentos}"
    fill="${
        preto
            ? "#000000"
            : "none"
    }"
    stroke="#0000FF"
    stroke-width="${espessura}"
    stroke-linejoin="round"
    stroke-linecap="round"
    fill-rule="evenodd"
/>
        `);
    }


    return partes.join(
        "\n"
    );
}


// =====================================================
// RÉGUAS
// =====================================================

function gerarReguaHorizontal(
    largura
) {

    reguaHorizontal.innerHTML =
        "";


    reguaHorizontal.style.width =
        `${
            largura *
            PX_POR_MM
        }px`;


    for (
        let mm = 0;
        mm <= largura;
        mm++
    ) {

        const marca =
            document.createElement(
                "div"
            );


        marca.className =
            "tick-horizontal";


        if (
            mm % 10 === 0
        ) {

            marca.classList.add(
                "maior"
            );


            const label =
                document.createElement(
                    "span"
                );


            label.className =
                "label";


            label.textContent =
                mm;


            marca.appendChild(
                label
            );
        }

        else if (
            mm % 5 === 0
        ) {

            marca.classList.add(
                "medio"
            );
        }


        marca.style.left =
            `${
                mm *
                PX_POR_MM
            }px`;


        reguaHorizontal.appendChild(
            marca
        );
    }
}


function gerarReguaVertical(
    altura
) {

    reguaVertical.innerHTML =
        "";


    reguaVertical.style.height =
        `${
            altura *
            PX_POR_MM
        }px`;


    for (
        let mm = 0;
        mm <= altura;
        mm++
    ) {

        const marca =
            document.createElement(
                "div"
            );


        marca.className =
            "tick-vertical";


        if (
            mm % 10 === 0
        ) {

            marca.classList.add(
                "maior"
            );


            const label =
                document.createElement(
                    "span"
                );


            label.className =
                "label";


            label.textContent =
                mm;


            marca.appendChild(
                label
            );
        }

        else if (
            mm % 5 === 0
        ) {

            marca.classList.add(
                "medio"
            );
        }


        marca.style.top =
            `${
                mm *
                PX_POR_MM
            }px`;


        reguaVertical.appendChild(
            marca
        );
    }
}


// =====================================================
// PRANCHETA
// =====================================================

function atualizarPrancheta(
    svg,
    bounds
) {

    const visual =
        boundsVisual(
            bounds
        );


    const larguraPrancheta =
        Math.max(
            50,

            Math.ceil(
                (
                    visual.width +
                    MARGEM_PRANCHETA_MM *
                    2
                ) /
                10
            ) *
            10
        );


    const alturaPrancheta =
        Math.max(
            50,

            Math.ceil(
                (
                    visual.height +
                    MARGEM_PRANCHETA_MM *
                    2
                ) /
                10
            ) *
            10
        );


    const larguraPx =
        larguraPrancheta *
        PX_POR_MM;


    const alturaPx =
        alturaPrancheta *
        PX_POR_MM;


    mesaMedicao.style.width =
        `${
            larguraPx +
            LARGURA_REGUA_VERTICAL
        }px`;


    mesaMedicao.style.height =
        `${
            alturaPx +
            ALTURA_REGUA_HORIZONTAL
        }px`;


    areaMedicao.style.width =
        `${larguraPx}px`;


    areaMedicao.style.height =
        `${alturaPx}px`;


    areaMedicao.style.setProperty(
        "--grid-1",
        `${PX_POR_MM}px`
    );


    areaMedicao.style.setProperty(
        "--grid-5",
        `${
            PX_POR_MM *
            5
        }px`
    );


    areaMedicao.style.setProperty(
        "--grid-10",
        `${
            PX_POR_MM *
            10
        }px`
    );


    const w =
        visual.width *
        PX_POR_MM;


    const h =
        visual.height *
        PX_POR_MM;


    pecaPreview.style.width =
        `${w}px`;


    pecaPreview.style.height =
        `${h}px`;


    pecaPreview.style.left =
        `${
            (
                larguraPx -
                w
            ) /
            2
        }px`;


    pecaPreview.style.top =
        `${
            (
                alturaPx -
                h
            ) /
            2
        }px`;


    pecaPreview.innerHTML =
        svg;


    medidasPreview.textContent =
        `↔ ${
            bounds.width
                .toFixed(1)
        } mm   ↕ ${
            bounds.height
                .toFixed(1)
        } mm`;


    gerarReguaHorizontal(
        larguraPrancheta
    );


    gerarReguaVertical(
        alturaPrancheta
    );
}


// =====================================================
// GERAÇÃO
// =====================================================

async function gerarPreview(
    final = false
) {

    if (
        !dadosSvg
    ) {

        return;
    }


    await inicializarPathKit();


    const id =
        ++geracaoAtual;


    let desenho =
        null;


    let base =
        null;


    let corte =
        null;


    let usouContornoAutomatico =
        false;


    const formato =
        formatoAtual();


    try {

        // =========================================
        // CHAVEIRO
        // =========================================

        if (
            formato ===
            "chaveiro"
        ) {

            desenho =
                criarDesenhoChaveiro(
                    dadosSvg,
                    Number(
                        inputTamanho.value
                    )
                );


            const resultadoBase =
                gerarBaseCorteChaveiro(
                    desenho.completo,
                    Number(
                        inputBorda.value
                    )
                );


            base =
                resultadoBase.path;


            usouContornoAutomatico =
                resultadoBase.automatico;
        }


        // =========================================
        // CARD
        // =========================================

        else {

            const largura =
                Number(
                    inputCardLargura.value
                );


            const altura =
                Number(
                    inputCardAltura.value
                );


            const raio =
                Number(
                    inputCardRaio.value
                );


            const margem =
                Number(
                    inputCardMargem.value
                );


            desenho =
                criarDesenhoCard(
                    dadosSvg,
                    largura,
                    altura,
                    margem
                );


            base =
                criarCard(
                    largura,
                    altura,
                    raio
                );
        }


        // =========================================
        // ARGOLA
        // =========================================

        if (
            formato === "card" &&
            !cardTemArgola()
        ) {

            corte =
                base.copy();
        }

        else {

            corte =
                adicionarArgola(
                    base,

                    Number(
                        inputFuro.value
                    ),

                    Number(
                        inputEspessuraArgola.value
                    ),

                    Number(
                        inputPosicaoArgola.value
                    ) /
                    100
                );
        }


        // =========================================
        // PATHS
        // =========================================

        const dCorte =
            corte.toSVGString();


        const dFill =
            desenho.preenchimentos
                ? desenho.preenchimentos
                    .toSVGString()
                : "";


        const dStroke =
            desenho.tracos
                ? desenho.tracos
                    .toSVGString()
                : "";


        const bounds =
            boundsPath(
                corte
            );


        dimensoesFinais.textContent =
            `Dimensões finais: ${
                bounds.width
                    .toFixed(1)
            } × ${
                bounds.height
                    .toFixed(1)
            } mm`;


        const gravacaoPreview =
            markupGravacao(
                dFill,
                dStroke,
                false,
                ESPESSURA_GRAVACAO_PREVIEW_MM
            );


        const gravacaoFinal =
            markupGravacao(
                dFill,
                dStroke,
                final &&
                    inputPreenchimento.checked,
                ESPESSURA_GRAVACAO_MM
            );


        const autor =
            markupAutor(
                bounds
            );


        const visual =
            boundsVisual(
                bounds
            );


        // =========================================
        // PREVIEW
        // =========================================

        const svgPreview =
            `
<svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="${visual.minX} ${visual.minY} ${visual.width} ${visual.height}"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid meet"
    shape-rendering="geometricPrecision"
>
    <path
        d="${dCorte}"
        fill="none"
        stroke="#FF0000"
        stroke-width="${ESPESSURA_CORTE_MM}"
        stroke-linejoin="round"
        stroke-linecap="round"
    />

    ${gravacaoPreview}

    ${autor}
</svg>
            `.trim();


        // =========================================
        // DOWNLOAD
        // =========================================

        if (
            final
        ) {

            const m =
                MARGEM_SVG_DOWNLOAD_MM;


            const x =
                visual.minX -
                m;


            const y =
                visual.minY -
                m;


            const w =
                visual.width +
                m *
                2;


            const h =
                visual.height +
                m *
                2;


            svgGerado =
                `
<svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="${x} ${y} ${w} ${h}"
    width="${w.toFixed(3)}mm"
    height="${h.toFixed(3)}mm"
    preserveAspectRatio="xMinYMin meet"
    shape-rendering="geometricPrecision"
>
    <!-- VERMELHO = CORTE -->
    <path
        d="${dCorte}"
        fill="none"
        stroke="#FF0000"
        stroke-width="${ESPESSURA_CORTE_MM}"
        stroke-linejoin="round"
        stroke-linecap="round"
    />

    <!-- AZUL / PRETO = GRAVAÇÃO -->
    ${gravacaoFinal}

    <!-- AUTOR -->
    ${autor}
</svg>
                `.trim();


            botaoBaixar.disabled =
                false;


            definirMensagem(
                `${
                    usouContornoAutomatico
                        ? "Contorno externo criado automaticamente. "
                        : ""
                }Arquivo pronto: ${
                    gerarNomeArquivoDownload()
                }`
            );
        }

        else {

            svgGerado =
                "";


            botaoBaixar.disabled =
                true;


            if (
                formato ===
                    "chaveiro" &&
                usouContornoAutomatico
            ) {

                definirMensagem(
                    "O desenho possui partes externas separadas. Foi criado um contorno de corte automático."
                );
            }

            else {

                definirMensagem(
                    formato ===
                        "card"

                        ? (
                            cardTemArgola()
                                ? "Prévia do card atualizada."
                                : "Prévia do card sem argola atualizada."
                        )

                        : "Prévia do chaveiro atualizada."
                );
            }
        }


        if (
            id !==
            geracaoAtual
        ) {

            return;
        }


        atualizarPrancheta(
            svgPreview,
            bounds
        );
    }

    catch (erro) {

        console.error(
            erro
        );


        definirMensagem(
            "Erro: " +
            erro.message,
            true
        );
    }

    finally {

        if (
            corte
        ) {

            corte.delete();
        }


        if (
            base
        ) {

            base.delete();
        }


        if (
            desenho
        ) {

            desenho.completo.delete();


            if (
                desenho.preenchimentos
            ) {

                desenho.preenchimentos
                    .delete();
            }


            if (
                desenho.tracos
            ) {

                desenho.tracos
                    .delete();
            }
        }
    }
}


// =====================================================
// DOWNLOAD
// =====================================================

function baixarSvg() {

    if (
        !svgGerado
    ) {

        return;
    }


    const blob =
        new Blob(
            [
                '<?xml version="1.0" encoding="UTF-8"?>\n' +
                svgGerado
            ],
            {
                type:
                    "image/svg+xml;charset=utf-8"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href =
        url;


    link.download =
        gerarNomeArquivoDownload();


    document.body.appendChild(
        link
    );


    link.click();


    link.remove();


    URL.revokeObjectURL(
        url
    );
}


// =====================================================
// ATUALIZAÇÃO
// =====================================================

function solicitarAtualizacao() {

    svgGerado =
        "";


    botaoBaixar.disabled =
        true;


    if (
        !dadosSvg
    ) {

        return;
    }


    if (
        frameAtualizacao !==
        null
    ) {

        return;
    }


    frameAtualizacao =
        requestAnimationFrame(
            async () => {

                frameAtualizacao =
                    null;


                await gerarPreview(
                    false
                );
            }
        );
}


// =====================================================
// ARGOLA
// =====================================================

function atualizarControlesArgola() {

    const habilitar =
        formatoAtual() ===
            "chaveiro" ||
        cardTemArgola();


    inputFuro.disabled =
        !habilitar;


    inputEspessuraArgola.disabled =
        !habilitar;


    inputPosicaoArgola.disabled =
        !habilitar;
}


// =====================================================
// FORMATO
// =====================================================

function atualizarInterfaceFormato() {

    const card =
        formatoAtual() ===
        "card";


    controlesCard.classList.toggle(
        "hidden",
        !card
    );


    controlesChaveiro.classList.toggle(
        "hidden",
        card
    );


    if (
        card
    ) {

        inputPosicaoArgola.value =
            50;


        valorPosicaoArgola.textContent =
            "50%";
    }

    else {

        inputPosicaoArgola.value =
            25;


        valorPosicaoArgola.textContent =
            "25%";
    }


    atualizarControlesArgola();


    solicitarAtualizacao();
}


// =====================================================
// ARQUIVO
// =====================================================

async function carregarArquivo(
    arquivo
) {

    if (
        !arquivo
    ) {

        return;
    }


    if (
        !arquivo.name
            .toLowerCase()
            .endsWith(
                ".svg"
            )
    ) {

        throw new Error(
            "Selecione um arquivo SVG."
        );
    }


    nomeOriginalArquivo =
        arquivo.name;


    nomeArquivo.textContent =
        arquivo.name;


    nomeBaseArquivo =
        obterNomeDesenhoArquivo(
            arquivo.name
        );


    definirMensagem(
        "Lendo arquivo SVG..."
    );


    const textoOriginal =
        await arquivo.text();


    svgOriginalText =
        sanitizarSvgTexto(
            textoOriginal
        );


    previewArquivo.innerHTML =
        svgOriginalText;


    const svg =
        previewArquivo.querySelector(
            "svg"
        );


    if (
        !svg
    ) {

        throw new Error(
            "SVG inválido."
        );
    }


    svg.removeAttribute(
        "width"
    );


    svg.removeAttribute(
        "height"
    );


    svg.setAttribute(
        "preserveAspectRatio",
        "xMidYMid meet"
    );


    await inicializarPathKit();


    definirMensagem(
        `Carregando: ${
            nomeBaseArquivo
        }`
    );


    await proximoFrame();


    dadosSvg =
        prepararDadosSvg(
            svgOriginalText
        );


    botaoGerar.disabled =
        false;


    await gerarPreview(
        false
    );
}


// =====================================================
// EVENTOS
// =====================================================

inputArquivo.addEventListener(
    "change",
    async event => {

        try {

            await carregarArquivo(
                event.target.files[0]
            );
        }

        catch (erro) {

            console.error(
                erro
            );


            definirMensagem(
                erro.message,
                true
            );
        }
    }
);


formatoChaveiro.addEventListener(
    "change",
    atualizarInterfaceFormato
);


formatoCard.addEventListener(
    "change",
    atualizarInterfaceFormato
);


if (
    inputCardArgola
) {

    inputCardArgola.addEventListener(
        "change",
        () => {

            atualizarControlesArgola();

            solicitarAtualizacao();
        }
    );
}


inputTamanho.addEventListener(
    "input",
    () => {

        valorTamanho.textContent =
            `${
                Number(
                    inputTamanho.value
                )
                    .toFixed(0)
            } mm`;


        solicitarAtualizacao();
    }
);


inputBorda.addEventListener(
    "input",
    () => {

        valorBorda.textContent =
            `${
                Number(
                    inputBorda.value
                )
                    .toFixed(1)
            } mm`;


        solicitarAtualizacao();
    }
);


[
    inputCardLargura,
    inputCardAltura,
    inputCardRaio,
    inputCardMargem,
    inputFuro,
    inputEspessuraArgola
]
    .forEach(
        input => {

            input.addEventListener(
                "input",
                solicitarAtualizacao
            );
        }
    );


inputPosicaoArgola.addEventListener(
    "input",
    () => {

        valorPosicaoArgola.textContent =
            `${
                inputPosicaoArgola.value
            }%`;


        solicitarAtualizacao();
    }
);


inputIdentificarAutor.addEventListener(
    "change",
    () => {

        inputNomeAutor.disabled =
            !inputIdentificarAutor.checked;


        solicitarAtualizacao();
    }
);


inputNomeAutor.addEventListener(
    "input",
    () => {

        inputNomeAutor.value =
            inputNomeAutor.value
                .replace(
                    /[\r\n]+/g,
                    " "
                );


        solicitarAtualizacao();
    }
);


inputPreenchimento.addEventListener(
    "change",
    solicitarAtualizacao
);


botaoGerar.addEventListener(
    "click",
    async () => {

        if (
            inputIdentificarAutor.checked &&
            !inputNomeAutor.value.trim()
        ) {

            definirMensagem(
                "Digite o nome do autor.",
                true
            );


            inputNomeAutor.focus();


            return;
        }


        botaoGerar.disabled =
            true;


        botaoGerar.textContent =
            "Gerando...";


        try {

            await gerarPreview(
                true
            );
        }

        finally {

            botaoGerar.disabled =
                false;


            botaoGerar.textContent =
                "Gerar";
        }
    }
);


botaoBaixar.addEventListener(
    "click",
    baixarSvg
);


// =====================================================
// INICIALIZAÇÃO
// =====================================================

function iniciarAplicacao() {

    inputNomeAutor.disabled =
        !inputIdentificarAutor.checked;


    valorTamanho.textContent =
        `${
            inputTamanho.value
        } mm`;


    valorBorda.textContent =
        `${
            Number(
                inputBorda.value
            )
                .toFixed(1)
        } mm`;


    valorPosicaoArgola.textContent =
        `${
            inputPosicaoArgola.value
        }%`;


    if (
        inputCardArgola
    ) {

        inputCardArgola.checked =
            true;
    }


    atualizarInterfaceFormato();


    atualizarControlesArgola();


    inicializarPathKit()
        .catch(
            erro => {

                console.error(
                    erro
                );


                definirMensagem(
                    erro.message,
                    true
                );
            }
        );
}


iniciarAplicacao();
