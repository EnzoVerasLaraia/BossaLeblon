/* =============================================================
   BOSSA LEBLON — LÓGICA DA PÁGINA
   -------------------------------------------------------------
   Lê os dados de js/imoveis.js (window.BOSSA) e:
     1. Monta os cards dos imóveis e o filtro por hóspedes
     2. Monta a lista e os pinos do mapa
     3. Abre a ficha do imóvel (modal) com galeria e formulário
     4. Gera os links do WhatsApp com a mensagem já escrita
     5. Cuida do cabeçalho, do menu do celular e da barra fixa

   Sem bibliotecas. Tudo dentro de um bloco { } para não vazar
   variáveis para o escopo global.
   ============================================================= */
{
  "use strict";

  const { config, imoveis } = window.BOSSA;
  const raiz = document.documentElement;
  raiz.classList.add("js"); // ativa as animações de entrada no CSS

  /* -----------------------------------------------------------
     UTILITÁRIOS
     ----------------------------------------------------------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  // Escapa texto antes de colocar dentro de HTML (segurança)
  const esc = (txt) =>
    String(txt).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Ícone do sprite
  const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  // Plural simples: plural(2, "quarto") → "2 quartos"
  const plural = (n, palavra, pl = palavra + "s") => `${n} ${n === 1 ? palavra : pl}`;

  // Link do WhatsApp com mensagem
  const linkWhats = (mensagem) =>
    `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(mensagem)}`;

  // Link do Google Maps (aceita link pronto ou endereço)
  const linkMaps = (maps) =>
    /^https?:\/\//.test(maps) ? maps : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(maps)}`;

  // Data ISO (2027-01-12) → 12/01/2027
  const dataBR = (iso) => iso.split("-").reverse().join("/");

  // Noites entre duas datas ISO
  const noites = (ini, fim) => Math.round((new Date(fim) - new Date(ini)) / 86400000);

  // Hoje no formato ISO (para o min dos campos de data)
  const hojeISO = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };

  /* -----------------------------------------------------------
     MENSAGENS DO WHATSAPP
     ----------------------------------------------------------- */

  // Mensagem do card (sem datas)
  function mensagemImovel(im) {
    return `Olá, Bossa Leblon! Tenho interesse no *${im.nome}* (${im.rua}, Leblon). Pode me passar disponibilidade e valores?`;
  }

  // Mensagem da ficha (com datas e hóspedes, se preenchidos)
  function mensagemPedido(im, { entrada, saida, hospedes }) {
    const linhas = [`Olá, Bossa Leblon! Tenho interesse no *${im.nome}* (${im.rua}, Leblon).`, ""];
    if (entrada) linhas.push(`Entrada: ${dataBR(entrada)}`);
    if (saida)   linhas.push(`Saída: ${dataBR(saida)}${entrada ? ` (${plural(noites(entrada, saida), "noite")})` : ""}`);
    if (hospedes) linhas.push(`Hóspedes: ${hospedes}`);
    if (entrada || saida || hospedes) linhas.push("");
    linhas.push("Pode me passar disponibilidade e valores?");
    return linhas.join("\n");
  }

  /* -----------------------------------------------------------
     FOTOS
     Se a foto não existir (ou ainda não foi enviada), mostra um
     placeholder com o traço do morro, sem quebrar o layout.
     ----------------------------------------------------------- */
  const MORRO_SVG = `
    <svg viewBox="0 0 1260 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke">
        <path d="M0 548 C 190 490 238 466 282 360 C 362 138 440 26 520 26 C 604 26 672 172 706 322"/>
        <path d="M8 556 C 240 612 382 574 522 478 C 612 398 706 306 806 306 C 906 306 980 386 1024 436 C 1088 498 1158 552 1260 552"/>
      </g>
    </svg>`;

  function fotoVazia(indice = 0) {
    const tom = ["", " foto-vazia--2", " foto-vazia--3"][indice % 3];
    return `<div class="foto-vazia${tom}">${MORRO_SVG}<span>Foto em breve</span></div>`;
  }

  function fotoHTML(src, alt, indice, { lazy = true } = {}) {
    if (!src) return fotoVazia(indice);
    return `<img src="${esc(src)}" alt="${esc(alt)}" ${lazy ? 'loading="lazy"' : ""} decoding="async"
              data-indice="${indice}" width="1600" height="1200">`;
  }

  // Troca qualquer <img> que falhar pelo placeholder
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (img.tagName !== "IMG" || !img.dataset.indice) return;
      img.outerHTML = fotoVazia(Number(img.dataset.indice));
    },
    true // captura: o evento "error" de imagem não sobe
  );

  /* -----------------------------------------------------------
     1. CARDS DOS IMÓVEIS + FILTRO
     ----------------------------------------------------------- */
  const grade = $("[data-grade]");
  const vazio = $("[data-vazio]");

  function fatosHTML(im) {
    const itens = [
      [ "pessoas", `Até ${plural(im.hospedes, "hóspede")}` ],
      [ "cama", im.quartos === 0 ? "Studio" : plural(im.quartos, "quarto") ],
      [ "banho", plural(im.banheiros, "banheiro") ],
    ];
    if (im.area)  itens.push([ "area", `${im.area} m²` ]);
    if (im.praia) itens.push([ "onda", im.praia ]);
    return itens.map(([i, t]) => `<li>${ico(i)}${esc(t)}</li>`).join("");
  }

  function cardHTML(im, n) {
    const qtd = im.fotos.length;
    return `
      <li class="card" data-id="${esc(im.id)}">
        <a class="card__foto" href="#${esc(im.id)}" aria-label="Ver fotos e detalhes de ${esc(im.nome)}">
          ${fotoHTML(im.fotos[0], im.nome, n)}
          ${qtd > 1 ? `<span class="card__qtd">${qtd} fotos</span>` : ""}
        </a>
        <div class="card__corpo">
          <h3 class="card__titulo">${esc(im.nome)}</h3>
          <p class="card__rua">${esc(im.rua)}, Leblon</p>
          <ul class="fatos">${fatosHTML(im)}</ul>
          <p class="card__resumo">${esc(im.resumo)}</p>
          <div class="card__acoes">
            <a class="btn btn--escuro" href="${linkWhats(mensagemImovel(im))}" target="_blank" rel="noopener">
              ${ico("whats")} Chamar no WhatsApp
            </a>
            <a class="link-seta" href="#${esc(im.id)}">
              Ver detalhes <svg class="ico ico--seta" aria-hidden="true"><use href="#i-seta"/></svg>
            </a>
          </div>
        </div>
      </li>`;
  }

  function renderizarCards(minHospedes = 0) {
    const lista = imoveis.filter((im) => im.hospedes >= minHospedes);
    grade.innerHTML = lista.map((im) => cardHTML(im, imoveis.indexOf(im))).join("");
    vazio.hidden = lista.length > 0;
  }

  $$("[data-filtro]").forEach((botao) => {
    botao.addEventListener("click", () => {
      $$("[data-filtro]").forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
      renderizarCards(Number(botao.dataset.filtro));
    });
  });

  // Esconde opções do filtro que nenhum imóvel atende (ex.: "6+" sem imóvel de 6)
  const maxHospedes = Math.max(...imoveis.map((im) => im.hospedes));
  $$("[data-filtro]").forEach((b) => {
    if (Number(b.dataset.filtro) > maxHospedes) b.hidden = true;
  });

  renderizarCards();

  /* -----------------------------------------------------------
     1b. FAIXA DE FOTOS DO HERO (loop infinito, esquerda → direita)
     A lista é duplicada: o CSS anima de -50% até 0, e como a
     segunda metade é cópia exata da primeira, o recomeço não
     tem emenda. Com "reduzir movimento" nada é duplicado e a
     faixa vira uma rolagem horizontal comum.
     ----------------------------------------------------------- */
  const trilhoFotos = $("[data-fotos-trilho]");
  const VELOCIDADE_FOTOS = 32; // px por segundo — calmo, dá para ver cada foto

  if (trilhoFotos && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    [...trilhoFotos.children].forEach((li) => {
      const copia = li.cloneNode(true);
      copia.setAttribute("aria-hidden", "true");
      copia.querySelector("img")?.setAttribute("alt", "");
      trilhoFotos.append(copia);
    });

    // Mesma velocidade em px/s em qualquer tela (a duração acompanha a largura)
    let larguraAnterior = 0;
    const ajustarDuracao = () => {
      const metade = trilhoFotos.scrollWidth / 2;
      if (Math.abs(metade - larguraAnterior) < 1) return;
      larguraAnterior = metade;
      trilhoFotos.style.setProperty("--fotos-dur", `${(metade / VELOCIDADE_FOTOS).toFixed(1)}s`);
    };
    ajustarDuracao();
    let esperaResize;
    window.addEventListener("resize", () => {
      clearTimeout(esperaResize);
      esperaResize = setTimeout(ajustarDuracao, 200);
    });
  }

  /* -----------------------------------------------------------
     2. MAPA: LISTA + PINOS
     ----------------------------------------------------------- */
  const listaMapa = $("[data-lista-mapa]");
  const pinos = $("[data-pinos]");
  const SVGNS = "http://www.w3.org/2000/svg";

  listaMapa.innerHTML = imoveis
    .map(
      (im, i) => `
      <li>
        <button class="local__item" type="button" data-abrir="${esc(im.id)}" data-alvo="${esc(im.id)}">
          <span class="local__n" aria-hidden="true">${i + 1}</span>
          <span class="local__nome">${esc(im.nome)}<span class="local__rua">${esc(im.rua)}</span></span>
          <svg class="ico ico--seta" aria-hidden="true"><use href="#i-seta"/></svg>
        </button>
      </li>`
    )
    .join("");

  imoveis.forEach((im, i) => {
    const g = document.createElementNS(SVGNS, "g");
    g.setAttribute("class", "pino");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", `${im.nome}, ${im.rua}`);
    g.dataset.abrir = im.id;
    g.dataset.alvo = im.id;
    g.innerHTML = `
      <circle class="pino__halo" cx="${im.mapa.x}" cy="${im.mapa.y}" r="34"/>
      <circle class="pino__ponto" cx="${im.mapa.x}" cy="${im.mapa.y}" r="16"/>
      <text class="pino__n" x="${im.mapa.x}" y="${im.mapa.y}">${i + 1}</text>`;
    pinos.appendChild(g);
  });

  // Destaca pino + item da lista juntos (hover ou foco em qualquer um)
  function destacar(id) {
    $$("[data-alvo]").forEach((el) => el.classList.toggle("is-ativo", el.dataset.alvo === id));
  }
  $$("[data-alvo]").forEach((el) => {
    el.addEventListener("pointerenter", () => destacar(el.dataset.alvo));
    el.addEventListener("focus", () => destacar(el.dataset.alvo));
    el.addEventListener("pointerleave", () => destacar(null));
    el.addEventListener("blur", () => destacar(null));
  });

  // Clique ou Enter/Espaço abre a ficha (via #id na URL)
  document.addEventListener("click", (e) => {
    const alvo = e.target.closest("[data-abrir]");
    if (alvo) location.hash = alvo.dataset.abrir;
  });
  pinos.addEventListener("keydown", (e) => {
    const alvo = e.target.closest("[data-abrir]");
    if (alvo && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      location.hash = alvo.dataset.abrir;
    }
  });

  /* -----------------------------------------------------------
     3. FICHA DO IMÓVEL (MODAL)
     Abre quando a URL tem #id-do-imovel — assim cada imóvel
     tem um link próprio que pode ser compartilhado.
     ----------------------------------------------------------- */
  const ficha = $("[data-ficha]");
  const form = $("[data-pedido]");
  const campoEntrada = $("[data-entrada]");
  const campoSaida = $("[data-saida]");
  const campoHospedes = $("[data-hospedes]");
  const erro = $("[data-erro]");
  const notaNoites = $("[data-noites]");
  const NOTA_PADRAO = notaNoites.textContent;

  const trilho = $("[data-galeria]");
  const btnAnt = $("[data-galeria-ant]");
  const btnProx = $("[data-galeria-prox]");
  const contador = $("[data-galeria-contador]");

  let imovelAtual = null;
  let rolagemAntes = 0;
  let ultimoFoco = null;

  function preencherFicha(im) {
    const n = imoveis.indexOf(im);
    $("[data-f-nome]").textContent = im.nome;
    $("[data-f-endereco]").textContent = `${im.rua}, Leblon · Rio de Janeiro`;
    $("[data-f-fatos]").innerHTML = fatosHTML(im);
    $("[data-f-descricao]").textContent = im.descricao;
    $("[data-f-comodidades]").innerHTML = im.comodidades.map((c) => `<li>${ico("check")}${esc(c)}</li>`).join("");
    $("[data-f-mapa]").href = linkMaps(im.maps);

    // Galeria
    const fotos = im.fotos.length ? im.fotos : [null];
    trilho.innerHTML = fotos
      .map((src, i) => `<div>${fotoHTML(src, `${im.nome}, foto ${i + 1}`, n + i, { lazy: i > 0 })}</div>`)
      .join("");
    trilho.scrollLeft = 0;
    atualizarGaleria();

    // Formulário
    form.reset();
    campoEntrada.min = hojeISO();
    campoSaida.min = hojeISO();
    campoHospedes.innerHTML =
      `<option value="">Selecione</option>` +
      Array.from({ length: im.hospedes }, (_, i) => `<option value="${i + 1}">${plural(i + 1, "hóspede")}</option>`).join("");
    limparErro();
    notaNoites.textContent = NOTA_PADRAO;
  }

  // Depois de preencher, já deixa o link do WhatsApp pronto
  function prepararFicha(im) {
    preencherFicha(im);
    atualizarEnvio();
  }

  function abrirFicha(id) {
    const im = imoveis.find((x) => x.id === id);
    if (!im) return;
    imovelAtual = im;
    prepararFicha(im);

    if (!ficha.open) {
      ultimoFoco = document.activeElement;
      rolagemAntes = window.scrollY;
      ficha.showModal();
      document.body.style.overflow = "hidden";
      // Próximo frame: liga a classe que dispara a transição de entrada
      requestAnimationFrame(() => ficha.classList.add("is-aberta"));
    }
  }

  function fecharFicha({ mexerNaUrl = true } = {}) {
    if (!ficha.open) return;
    ficha.classList.remove("is-aberta");
    document.body.style.overflow = "";

    // Saída mais rápida que a entrada
    const tempo = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200;
    setTimeout(() => {
      ficha.close();
      if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
    }, tempo);

    if (mexerNaUrl && location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
      window.scrollTo({ top: rolagemAntes, behavior: "instant" });
    }
    imovelAtual = null;
  }

  // Botão fechar, clique no fundo escuro e tecla Esc
  $("[data-fechar]").addEventListener("click", () => fecharFicha());
  ficha.addEventListener("click", (e) => { if (e.target === ficha) fecharFicha(); });
  ficha.addEventListener("cancel", (e) => { e.preventDefault(); fecharFicha(); });

  // Roteamento pelo hash (#id-do-imovel)
  function lerHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (imoveis.some((im) => im.id === id)) {
      abrirFicha(id);
    } else if (ficha.open && id !== imovelAtual?.id) {
      fecharFicha({ mexerNaUrl: false });
    }
  }
  window.addEventListener("hashchange", lerHash);

  /* ---------- Galeria ---------- */
  function indiceGaleria() {
    return Math.round(trilho.scrollLeft / Math.max(trilho.clientWidth, 1));
  }
  function atualizarGaleria() {
    const total = trilho.children.length;
    const i = Math.min(indiceGaleria(), total - 1);
    contador.textContent = `${i + 1} / ${total}`;
    btnAnt.disabled = i === 0;
    btnProx.disabled = i >= total - 1;
    $(".galeria__controles").hidden = total < 2;
  }
  function irPara(i) {
    const alvo = trilho.children[i];
    if (alvo) trilho.scrollTo({ left: alvo.offsetLeft, behavior: "smooth" });
  }
  btnAnt.addEventListener("click", () => irPara(indiceGaleria() - 1));
  btnProx.addEventListener("click", () => irPara(indiceGaleria() + 1));
  trilho.addEventListener("scroll", () => requestAnimationFrame(atualizarGaleria), { passive: true });
  trilho.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); irPara(indiceGaleria() + 1); }
    if (e.key === "ArrowLeft")  { e.preventDefault(); irPara(indiceGaleria() - 1); }
  });

  /* ---------- Formulário → WhatsApp ---------- */
  function limparErro() {
    erro.hidden = true;
    erro.textContent = "";
    campoSaida.removeAttribute("aria-invalid");
  }

  function validarDatas() {
    const { value: ini } = campoEntrada;
    const { value: fim } = campoSaida;
    limparErro();
    if (ini && fim && noites(ini, fim) < 1) {
      erro.textContent = "A saída precisa ser depois da entrada.";
      erro.hidden = false;
      campoSaida.setAttribute("aria-invalid", "true");
      notaNoites.textContent = NOTA_PADRAO;
      return false;
    }
    notaNoites.textContent = ini && fim
      ? `${plural(noites(ini, fim), "noite")} · você recebe disponibilidade e valores.`
      : NOTA_PADRAO;
    return true;
  }

  // O link "Enviar pelo WhatsApp" é reescrito a cada mudança
  const botaoEnviar = $("[data-enviar]");
  function atualizarEnvio() {
    if (!imovelAtual) return;
    botaoEnviar.href = linkWhats(
      mensagemPedido(imovelAtual, {
        entrada: campoEntrada.value,
        saida: campoSaida.value,
        hospedes: campoHospedes.value,
      })
    );
  }

  // Ao escolher a entrada, a saída não pode ser antes dela
  campoEntrada.addEventListener("change", () => {
    campoSaida.min = campoEntrada.value || hojeISO();
    validarDatas();
  });
  campoSaida.addEventListener("change", validarDatas);
  form.addEventListener("input", atualizarEnvio);
  form.addEventListener("change", atualizarEnvio);

  // Datas inválidas: não deixa abrir o WhatsApp
  botaoEnviar.addEventListener("click", (e) => {
    if (!validarDatas()) {
      e.preventDefault();
      campoSaida.focus();
    }
  });

  // Enter dentro do formulário = clicar no botão
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    botaoEnviar.click();
  });

  /* -----------------------------------------------------------
     4. BOTÕES GERAIS DO WHATSAPP, INSTAGRAM E RODAPÉ
     ----------------------------------------------------------- */
  $$("[data-whats-geral]").forEach((a) => {
    const msg = a.dataset.msg === "grupo" ? config.mensagemGrupo : config.mensagemGeral;
    a.href = linkWhats(msg);
    a.target = "_blank";
    a.rel = "noopener";
  });
  $$("[data-whats-texto]").forEach((el) => (el.textContent = config.whatsappTexto));
  $$("[data-instagram]").forEach((a) => {
    if (config.instagram) a.href = config.instagram;
    else a.hidden = true;
  });
  $$("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* -----------------------------------------------------------
     5. CABEÇALHO, MENU DO CELULAR E BARRA FIXA
     ----------------------------------------------------------- */
  const topo = $("[data-topo]");
  const hero = $(".hero");
  const burger = $("[data-burger]");
  const menu = $("#menu");
  const barra = $("[data-barra]");
  const botaoHero = $(".hero__acoes .btn");

  // Topo fica branco quando o hero sai de baixo dele
  new IntersectionObserver(
    ([entrada]) => topo.classList.toggle("is-solido", !entrada.isIntersecting),
    { rootMargin: `-${parseInt(getComputedStyle(raiz).getPropertyValue("--topo-h"), 10) || 76}px 0px 0px 0px` }
  ).observe(hero);

  // Barra do celular: só depois que o botão do hero saiu da tela,
  // e some quando o fechamento (que já tem o botão) está visível
  barra.hidden = false;
  const visiveis = new Set();
  const observarBarra = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => (en.isIntersecting ? visiveis.add(en.target) : visiveis.delete(en.target)));
    barra.classList.toggle("is-visivel", visiveis.size === 0);
  });
  [botaoHero, $(".fecho"), $(".rodape")].forEach((el) => observarBarra.observe(el));

  // Menu do celular
  function alternarMenu(abrir) {
    burger.setAttribute("aria-expanded", String(abrir));
    burger.querySelector(".sr").textContent = abrir ? "Fechar menu" : "Abrir menu";
    menu.classList.toggle("is-aberto", abrir);
    topo.classList.toggle("menu-aberto", abrir);
    document.body.style.overflow = abrir ? "hidden" : "";
  }
  burger.addEventListener("click", () => alternarMenu(burger.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) alternarMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") alternarMenu(false);
  });

  /* -----------------------------------------------------------
     INÍCIO
     ----------------------------------------------------------- */
  // PRELOADER: o logo enche de 0 a 100% acompanhando o carregamento
  // real (imagens + fontes + evento load). Ao terminar, some e
  // dispara a entrada do hero.
  const preload = $("[data-preload]");
  const pctTexto = $("[data-preload-pct]");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TEMPO_MINIMO = semMovimento ? 0 : 1200; // ms: evita um "piscar"
  const inicio = performance.now();

  function entrarHero() {
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add("carregado")));
  }

  if (!preload) {
    raiz.classList.remove("carregando");
    entrarHero();
  } else {
    // Cada recurso carregado avança o progresso real
    const imgs = $$("img").filter((img) => img.loading !== "lazy");
    const total = imgs.length + 2; // + fontes + evento load
    let prontos = 0;
    let paginaPronta = false;
    const marcar = () => { prontos = Math.min(prontos + 1, total); };

    imgs.forEach((img) => {
      if (img.complete) marcar();
      else {
        img.addEventListener("load", marcar, { once: true });
        img.addEventListener("error", marcar, { once: true });
      }
    });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(marcar);
    const aoCarregar = () => { paginaPronta = true; prontos = total; };
    if (document.readyState === "complete") aoCarregar();
    else window.addEventListener("load", aoCarregar, { once: true });
    setTimeout(aoCarregar, 8000); // rede lenta: não prende o visitante

    let mostrado = 0;
    function passo(agora) {
      // Alvo = progresso real, limitado pelo tempo mínimo (anda suave)
      const porTempo = TEMPO_MINIMO ? Math.min((agora - inicio) / TEMPO_MINIMO, 1) : 1;
      const alvo = paginaPronta ? porTempo : Math.min(prontos / total, porTempo, 0.95);
      mostrado += (alvo - mostrado) * (semMovimento ? 1 : 0.12);
      if (alvo === 1 && 1 - mostrado < 0.004) mostrado = 1;

      const pct = Math.round(mostrado * 100);
      preload.style.setProperty("--p", mostrado.toFixed(4));
      pctTexto.textContent = pct;
      preload.setAttribute("aria-valuenow", pct);

      if (mostrado < 1) { requestAnimationFrame(passo); return; }

      setTimeout(() => {
        preload.classList.add("is-saindo");
        raiz.classList.remove("carregando");
        entrarHero();
        setTimeout(() => preload.hidden = true, 700);
      }, semMovimento ? 0 : 250);
    }
    requestAnimationFrame(passo);
  }

  // Se a página abriu já com #imovel na URL, abre a ficha
  lerHash();
}
