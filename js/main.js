/* =============================================================
   BOSSA LEBLON — LÓGICA DA PÁGINA
   -------------------------------------------------------------
   Lê os dados de js/imoveis.js (window.BOSSA) e:
     1. Monta os cards dos imóveis e o filtro por hóspedes
     2. Monta a lista do mapa (Google Maps) e os pontos de referência
     3. Abre a ficha do imóvel (modal) com galeria, calendário e hóspedes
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

  // Datas como texto ISO ("2027-01-12"), sempre no fuso de quem visita.
  // Texto ISO pode ser comparado direto: "2027-01-12" < "2027-01-20".
  const iso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const deIso = (s) => {
    const [a, m, d] = s.split("-").map(Number);
    return new Date(a, m - 1, d);
  };
  const somarDias = (s, n) => {
    const d = deIso(s);
    d.setDate(d.getDate() + n);
    return iso(d);
  };
  const hojeISO = () => iso(new Date());

  // Usuário pediu menos movimento no sistema?
  const reduzMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  function fotoHTML(src, alt, indice, { lazy = true, posicao = "" } = {}) {
    if (!src) return fotoVazia(indice);
    return `<img src="${esc(src)}" alt="${esc(alt)}" ${lazy ? 'loading="lazy"' : ""} decoding="async"
              data-indice="${indice}" width="1600" height="1200"${posicao ? ` style="object-position:${esc(posicao)}"` : ""}>`;
  }

  /* Slide da galeria da ficha. Todas as mídias ocupam o MESMO quadro:
     a foto aparece inteira (sem corte) e o espaço que sobra é
     preenchido com uma cópia dela desfocada. No celular, as fotos
     horizontais preenchem o quadro todo (ver marcarOrientacao). */
  function slideFotoHTML(src, alt, indice, lazy) {
    return `
      <div class="midia">
        <img class="midia__fundo" src="${esc(src)}" alt="" aria-hidden="true" ${lazy ? 'loading="lazy"' : ""} decoding="async">
        ${fotoHTML(src, alt, indice, { lazy })}
      </div>`;
  }

  /* Vídeos: sempre sem som (muted, sem controle de volume) e com um
     botão de velocidade 1× → 1,5× → 2×. Tocam sozinhos quando o slide
     aparece e pausam quando sai. Toque no vídeo para pausar/continuar. */
  const VELOCIDADES = [1, 1.5, 2];
  let velocidade = 1; // a escolha vale para todos os vídeos
  const velTexto = (v) => `${String(v).replace(".", ",")}×`;

  function slideVideoHTML(src, nome, n, total) {
    return `
      <div class="midia midia--video">
        <video class="midia__video" src="${esc(src)}#t=0.1" muted playsinline loop preload="metadata"
               disablepictureinpicture aria-label="Vídeo ${n} de ${total} do ${esc(nome)}, sem som"></video>
        <button class="video__play" type="button" data-video-play aria-label="Reproduzir vídeo">
          <svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>
        </button>
        <div class="video__barra">
          <span class="video__selo">Vídeo · sem som</span>
          <button class="video__vel" type="button" data-video-vel aria-label="Velocidade do vídeo: ${velTexto(velocidade)}. Toque para acelerar">${velTexto(velocidade)}</button>
        </div>
        <span class="video__progresso" aria-hidden="true"><i></i></span>
      </div>`;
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

  // Campos null não aparecem (ex.: dado ainda não confirmado)
  const temValor = (v) => v !== null && v !== undefined;

  function fatosHTML(im) {
    const itens = [];
    if (temValor(im.hospedes))  itens.push([ "pessoas", `Até ${plural(im.hospedes, "hóspede")}` ]);
    if (temValor(im.quartos))   itens.push([ "cama", im.quartos === 0 ? "Studio" : plural(im.quartos, im.suites ? "suíte" : "quarto") ]);
    if (temValor(im.banheiros)) itens.push([ "banho", plural(im.banheiros, "banheiro") ]);
    if (im.area)  itens.push([ "area", `${im.area} m²` ]);
    if (im.praia) itens.push([ "onda", im.praia ]);
    return itens.map(([i, t]) => `<li>${ico(i)}${esc(t)}</li>`).join("");
  }

  // "21 fotos" · "2 fotos · 3 vídeos"
  function qtdMidia(im) {
    const f = im.fotos.length;
    const v = (im.videos || []).length;
    const partes = [];
    if (f > 1 || (f && v)) partes.push(plural(f, "foto"));
    if (v) partes.push(plural(v, "vídeo"));
    return partes.join(" · ");
  }

  function cardHTML(im, n) {
    const qtd = qtdMidia(im);
    return `
      <li class="card" data-id="${esc(im.id)}">
        <a class="card__foto" href="#${esc(im.id)}" aria-label="Ver fotos e detalhes de ${esc(im.nome)}">
          ${fotoHTML(im.fotos[0], im.nome, n, { posicao: im.capaPosicao })}
          ${qtd ? `<span class="card__qtd">${qtd}</span>` : ""}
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

  // Imóvel sem número de hóspedes definido conta como "2" no filtro
  const hospedesFiltro = (im) => (temValor(im.hospedes) ? im.hospedes : 2);

  function renderizarCards(minHospedes = 0) {
    const lista = imoveis.filter((im) => hospedesFiltro(im) >= minHospedes);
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
  const maxHospedes = Math.max(...imoveis.map(hospedesFiltro));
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
     2. MAPA: GOOGLE MAPS NAVEGÁVEL + LISTA DOS IMÓVEIS
     O mapa é o Google Maps incorporado (sem chave de API): dá para
     arrastar, dar zoom e abrir no app. Escolher um apartamento leva
     o mapa até a rua dele e mostra os pontos de referência; tocar
     em um ponto leva o mapa até ele.
     ----------------------------------------------------------- */
  const listaMapa = $("[data-lista-mapa]");
  const frameMapa = $("[data-mapa-frame]");
  const rotuloMapa = $("[data-mapa-rotulo]");
  const abrirMapa = $("[data-mapa-abrir]");

  const linkEmbed = (busca, zoom = 16) =>
    `https://maps.google.com/maps?q=${encodeURIComponent(busca)}&z=${zoom}&hl=pt-BR&output=embed`;

  function mostrarNoMapa(busca, rotulo, zoom) {
    const src = linkEmbed(busca, zoom);
    if (frameMapa.src !== src) frameMapa.src = src;
    rotuloMapa.textContent = rotulo;
    abrirMapa.href = linkMaps(busca);
  }

  listaMapa.innerHTML = imoveis
    .map(
      (im, i) => `
      <li class="local__item" data-alvo="${esc(im.id)}">
        <button class="local__btn" type="button" data-mapa-imovel="${esc(im.id)}"
                aria-expanded="false" aria-controls="refs-${esc(im.id)}">
          <span class="local__n" aria-hidden="true">${i + 1}</span>
          <span class="local__nome">${esc(im.nome)}<span class="local__rua">${esc(im.rua)}, Leblon</span></span>
          <svg class="ico local__seta" aria-hidden="true"><use href="#i-seta"/></svg>
        </button>
        <div class="local__refs" id="refs-${esc(im.id)}" hidden>
          <p class="local__refs-titulo">Pontos de referência</p>
          <ul class="refs">
            ${(im.referencias || [])
              .map(
                (r) => `
              <li>
                <button class="ref" type="button" data-mapa-ref="${esc(r.maps)}" data-rotulo="${esc(r.nome)}">
                  ${ico("pino")}
                  <span>${esc(r.nome)}<small>${esc(r.onde)}</small></span>
                </button>
              </li>`
              )
              .join("")}
          </ul>
          <a class="link-seta" href="#${esc(im.id)}">
            Ver fotos e detalhes <svg class="ico ico--seta" aria-hidden="true"><use href="#i-seta"/></svg>
          </a>
        </div>
      </li>`
    )
    .join("");

  function selecionarNoMapa(id) {
    $$(".local__item", listaMapa).forEach((li) => {
      const ativo = li.dataset.alvo === id;
      li.classList.toggle("is-ativo", ativo);
      $(".local__btn", li).setAttribute("aria-expanded", String(ativo));
      $(".local__refs", li).hidden = !ativo;
    });
    $$(".ref", listaMapa).forEach((r) => r.removeAttribute("aria-current"));
    const im = imoveis.find((x) => x.id === id);
    if (im) mostrarNoMapa(im.maps, `${im.nome} · ${im.rua}`, 16);
    else mostrarNoMapa(config.mapaInicial, config.mapaInicial, 15);
  }

  // No celular a lista fica embaixo do mapa: se o mapa saiu da tela,
  // rola até ele para o visitante ver o ponto escolhido
  function garantirMapaVisivel() {
    if (!matchMedia("(max-width: 960px)").matches) return; // no desktop o mapa já fica fixo ao lado
    const caixa = frameMapa.getBoundingClientRect();
    const topo = parseInt(getComputedStyle(raiz).getPropertyValue("--topo-h"), 10) || 76;
    if (caixa.top < topo || caixa.bottom > window.innerHeight) {
      frameMapa.closest(".mapa").scrollIntoView({ behavior: reduzMovimento() ? "auto" : "smooth", block: "start" });
    }
  }

  listaMapa.addEventListener("click", (e) => {
    const btnImovel = e.target.closest("[data-mapa-imovel]");
    if (btnImovel) {
      // Tocar de novo no apartamento aberto fecha e volta à visão do bairro
      const aberto = btnImovel.getAttribute("aria-expanded") === "true";
      selecionarNoMapa(aberto ? null : btnImovel.dataset.mapaImovel);
      return;
    }
    const btnRef = e.target.closest("[data-mapa-ref]");
    if (btnRef) {
      $$(".ref", listaMapa).forEach((r) =>
        r === btnRef ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current"));
      mostrarNoMapa(btnRef.dataset.mapaRef, btnRef.dataset.rotulo, 17);
      garantirMapaVisivel();
    }
  });

  /* -----------------------------------------------------------
     3. FICHA DO IMÓVEL (MODAL)
     Abre quando a URL tem #id-do-imovel — assim cada imóvel
     tem um link próprio que pode ser compartilhado.
     ----------------------------------------------------------- */
  const ficha = $("[data-ficha]");
  const caixaFicha = $(".ficha__caixa");
  const infoFicha = $(".ficha__info");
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

    // Pontos de referência (cada um abre no Google Maps)
    const refs = im.referencias || [];
    const listaRefs = $("[data-f-refs]");
    listaRefs.innerHTML = refs
      .map(
        (r) => `
        <li>
          <a href="${esc(linkMaps(r.maps))}" target="_blank" rel="noopener">
            ${ico("pino")}<span>${esc(r.nome)}<small>${esc(r.onde)}</small></span>
          </a>
        </li>`
      )
      .join("");
    listaRefs.hidden = listaRefs.previousElementSibling.hidden = refs.length === 0;

    // Galeria: fotos primeiro, depois os vídeos
    const videos = im.videos || [];
    const slides = im.fotos.map((src, i) => slideFotoHTML(src, `${im.nome}, foto ${i + 1}`, n + i, i > 0));
    videos.forEach((src, i) => slides.push(slideVideoHTML(src, im.nome, i + 1, videos.length)));
    if (!slides.length) slides.push(`<div class="midia">${fotoVazia(n)}</div>`);
    trilho.innerHTML = slides.join("");
    $$("video", trilho).forEach(prepararVideo);
    $$(".midia", trilho).forEach(marcarOrientacao);

    // Pedido: as datas já escolhidas continuam (comparar apartamentos
    // para a mesma viagem); hóspedes respeitam o máximo deste imóvel
    if (reserva.entrada && reserva.entrada < hojeISO()) reserva.entrada = reserva.saida = "";
    limiteHospedes = temValor(im.hospedes) ? im.hospedes : 10;
    reserva.hospedes = Math.min(Math.max(reserva.hospedes, 1), limiteHospedes);
    hospMax.textContent = temValor(im.hospedes) ? `Até ${im.hospedes} neste apartamento` : "";
    fecharCalendario();
    atualizarHospedes();
    atualizarDatas();
  }

  /* Volta tudo para o começo: foto 1 e topo das informações.
     Precisa rodar com a ficha JÁ aberta: com ela fechada o navegador
     ignora a rolagem e, ao reabrir, restaura a posição da última vez
     (era por isso que a ficha às vezes abria no meio da galeria). */
  function voltarAoInicio() {
    [trilho, caixaFicha, infoFicha].forEach((el) => {
      el.style.scrollBehavior = "auto"; // sem animação: a galeria já abre na foto 1
      el.scrollLeft = 0;
      el.scrollTop = 0;
      el.style.scrollBehavior = "";
    });
    slideAtual = -1;
    atualizarGaleria();
  }

  function abrirFicha(id) {
    const im = imoveis.find((x) => x.id === id);
    if (!im) return;
    imovelAtual = im;
    preencherFicha(im);

    if (!ficha.open) {
      ultimoFoco = document.activeElement;
      rolagemAntes = window.scrollY;
      ficha.showModal();
      document.body.style.overflow = "hidden";
      // Próximo frame: liga a classe que dispara a transição de entrada
      requestAnimationFrame(() => ficha.classList.add("is-aberta"));
    }
    voltarAoInicio();
  }

  function fecharFicha({ mexerNaUrl = true } = {}) {
    if (!ficha.open) return;
    $$("video", trilho).forEach((v) => v.pause());
    fecharCalendario();
    ficha.classList.remove("is-aberta");
    document.body.style.overflow = "";

    // Saída mais rápida que a entrada
    const tempo = reduzMovimento() ? 0 : 200;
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
  ficha.addEventListener("cancel", (e) => {
    // Com o calendário aberto, o Esc fecha só o calendário
    if (!calendario.hidden && e.cancelable) {
      e.preventDefault();
      fecharCalendario({ devolverFoco: true });
      return;
    }
    e.preventDefault();
    fecharFicha();
  });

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
  let slideAtual = -1;
  function atualizarGaleria() {
    const total = trilho.children.length;
    const i = Math.min(indiceGaleria(), total - 1);
    contador.textContent = `${i + 1} / ${total}`;
    btnAnt.disabled = i === 0;
    btnProx.disabled = i >= total - 1;
    $(".galeria__controles").hidden = total < 2;

    // Mudou de slide: toca o vídeo que entrou, pausa os outros
    if (i !== slideAtual) {
      slideAtual = i;
      [...trilho.children].forEach((slide, k) => {
        const v = $("video", slide);
        if (!v) return;
        if (k === i && ficha.open && !reduzMovimento()) v.play().catch(() => {});
        else v.pause();
      });
    }
  }

  /* Marca as mídias horizontais (mais largas que altas) com
     .midia--horizontal: no celular elas preenchem o quadro inteiro
     da galeria. Só dá para saber o tamanho real depois de carregar. */
  function marcarOrientacao(slide) {
    const m = $("img:not(.midia__fundo), video", slide);
    if (!m) return;
    const marcar = () => {
      const w = m.naturalWidth || m.videoWidth;
      const h = m.naturalHeight || m.videoHeight;
      if (w && h) slide.classList.toggle("midia--horizontal", w > h);
    };
    m.addEventListener(m.tagName === "VIDEO" ? "loadedmetadata" : "load", marcar);
    marcar(); // já carregada (cache)
  }

  /* ---------- Vídeos da galeria ---------- */
  function prepararVideo(v) {
    const slide = v.closest(".midia");
    const play = $("[data-video-play]", slide);
    const barra = $(".video__progresso i", slide);
    v.muted = true;            // sempre sem som
    v.defaultMuted = true;
    v.playbackRate = velocidade;
    v.defaultPlaybackRate = velocidade;

    const estado = () => {
      slide.classList.toggle("is-tocando", !v.paused);
      play.setAttribute("aria-label", v.paused ? "Reproduzir vídeo" : "Pausar vídeo");
      $("use", play).setAttribute("href", v.paused ? "#i-play" : "#i-pause");
    };
    v.addEventListener("play", estado);
    v.addEventListener("pause", estado);
    v.addEventListener("volumechange", () => { if (!v.muted) v.muted = true; });
    v.addEventListener("timeupdate", () => {
      if (v.duration) barra.style.transform = `scaleX(${v.currentTime / v.duration})`;
    });
    // Alguns navegadores voltam a velocidade para 1× ao carregar
    v.addEventListener("loadedmetadata", () => { v.playbackRate = velocidade; });
    estado();
  }

  trilho.addEventListener("click", (e) => {
    const slide = e.target.closest(".midia--video");
    if (!slide) return;
    const v = $("video", slide);

    // Botão de velocidade: 1× → 1,5× → 2× → 1×
    const btnVel = e.target.closest("[data-video-vel]");
    if (btnVel) {
      velocidade = VELOCIDADES[(VELOCIDADES.indexOf(velocidade) + 1) % VELOCIDADES.length];
      $$("video", trilho).forEach((x) => { x.playbackRate = velocidade; x.defaultPlaybackRate = velocidade; });
      $$("[data-video-vel]", trilho).forEach((b) => {
        b.textContent = velTexto(velocidade);
        b.setAttribute("aria-label", `Velocidade do vídeo: ${velTexto(velocidade)}. Toque para mudar`);
      });
      return;
    }

    // Botão de play ou toque no próprio vídeo: pausa/continua
    if (e.target.closest("[data-video-play]") || e.target === v) {
      if (v.paused) v.play().catch(() => {});
      else v.pause();
    }
  });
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

  /* -----------------------------------------------------------
     PEDIDO: CALENDÁRIO DE DATAS + HÓSPEDES → WHATSAPP
     Um calendário só para as duas datas: o 1º toque marca a
     entrada, o 2º a saída (enquanto escolhe, a faixa acompanha o
     mouse). Dias passados ficam bloqueados e a saída nunca fica
     antes da entrada, então não existe mensagem de erro.
     Período completo → o calendário recolhe sozinho.
     Teclado: setas mudam o dia, PageUp/PageDown o mês, Home/End
     o início/fim da semana, Enter escolhe, Esc fecha o calendário.
     ----------------------------------------------------------- */
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
                 "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const DIAS_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira",
                       "quinta-feira", "sexta-feira", "sábado"];
  const DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const MESES_A_FRENTE = 12; // até quantos meses à frente dá para escolher

  const reserva = { entrada: "", saida: "", hospedes: 2 };
  let limiteHospedes = 10;
  let modoData = "entrada";     // o que o próximo toque no calendário escolhe
  let mesVisivel = new Date();  // sempre no dia 1 do mês mostrado
  let dataFoco = "";            // dia que recebe o foco do teclado
  let previa = "";              // dia sob o mouse/foco enquanto escolhe a saída
  let esperaFechar = 0;

  const caixaDatas = $(".datas");
  const camposData = $$("[data-campo-data]");
  const valorEntrada = $("[data-valor-entrada]");
  const valorSaida = $("[data-valor-saida]");
  const calendario = $("[data-calendario]");
  const gradeCal = $(".calendario__grade");
  const calDias = $("[data-cal-dias]");
  const calMes = $("[data-cal-mes]");
  const calAnt = $("[data-cal-ant]");
  const calProx = $("[data-cal-prox]");
  const calDica = $("[data-cal-dica]");
  const calLimpar = $("[data-cal-limpar]");
  const hospMenos = $("[data-hosp-menos]");
  const hospMais = $("[data-hosp-mais]");
  const hospValor = $("[data-hosp-valor]");
  const hospMax = $("[data-hosp-max]");
  const botaoEnviar = $("[data-enviar]");

  // "sex, 12 jan" (o ano só aparece quando não é o ano atual)
  function dataCurta(s) {
    const d = deIso(s);
    const ano = d.getFullYear() !== new Date().getFullYear() ? ` ${d.getFullYear()}` : "";
    return `${DIAS_CURTOS[d.getDay()]}, ${d.getDate()} ${MESES_CURTOS[d.getMonth()]}${ano}`;
  }
  // "sexta-feira, 12 de janeiro de 2027" (para leitores de tela)
  function dataLonga(s) {
    const d = deIso(s);
    return `${DIAS_SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
  }

  // Limites: de hoje até o último dia do 12º mês à frente
  const dataMin = () => hojeISO();
  const dataMax = () => {
    const d = new Date();
    return iso(new Date(d.getFullYear(), d.getMonth() + MESES_A_FRENTE + 1, 0));
  };
  const limitar = (s) => {
    const min = dataMin(), max = dataMax();
    return s < min ? min : s > max ? max : s;
  };
  const inicioDoMes = (s) => {
    const d = deIso(s);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  };
  const noMesVisivel = (s) => {
    const d = deIso(s);
    return d.getFullYear() === mesVisivel.getFullYear() && d.getMonth() === mesVisivel.getMonth();
  };
  // Mesmo dia no mês seguinte/anterior (31/jan + 1 mês → 28/fev)
  function somarMeses(s, n) {
    const d = deIso(s);
    const alvo = new Date(d.getFullYear(), d.getMonth() + n, 1);
    const ultimoDia = new Date(alvo.getFullYear(), alvo.getMonth() + 1, 0).getDate();
    alvo.setDate(Math.min(d.getDate(), ultimoDia));
    return iso(alvo);
  }

  /* ---------- Calendário: grade do mês ---------- */
  // Monta os dias do mês visível (só quando o mês muda)
  function renderizarMes() {
    const ano = mesVisivel.getFullYear();
    const mes = mesVisivel.getMonth();
    const vazios = new Date(ano, mes, 1).getDay();
    const total = new Date(ano, mes + 1, 0).getDate();
    const min = dataMin(), max = dataMax(), hoje = hojeISO();

    calMes.textContent = `${MESES[mes]} de ${ano}`;
    let html = "";
    for (let dia = 1 - vazios; dia <= total; ) {
      html += "<tr>";
      for (let c = 0; c < 7; c++, dia++) {
        if (dia < 1 || dia > total) { html += "<td></td>"; continue; }
        const s = iso(new Date(ano, mes, dia));
        const fora = s < min || s > max;
        html += `<td data-iso="${s}"><button class="dia${s === hoje ? " is-hoje" : ""}" type="button"
          tabindex="-1" data-dia="${s}"${fora ? ' aria-disabled="true"' : ""}>${dia}</button></td>`;
      }
      html += "</tr>";
    }
    calDias.innerHTML = html;

    calAnt.disabled = mesVisivel <= inicioDoMes(min);
    calProx.disabled = mesVisivel >= inicioDoMes(max);
    pintarDias();
  }

  // Pinta entrada, saída, a faixa entre elas e a prévia — sem remontar a grade
  function pintarDias() {
    const { entrada, saida } = reserva;
    const hoje = hojeISO();
    const comPrevia = modoData === "saida" && !!entrada && !saida && previa > entrada;
    const fim = saida || (comPrevia ? previa : "");
    gradeCal.classList.toggle("is-previa", comPrevia);

    $$("td[data-iso]", calDias).forEach((td) => {
      const s = td.dataset.iso;
      const dia = td.firstElementChild;
      const ehInicio = s === entrada;
      const ehFim = !!fim && s === fim;
      td.classList.toggle("is-faixa", !!fim && s > entrada && s < fim);
      td.classList.toggle("is-faixa-inicio", ehInicio && !!fim);
      td.classList.toggle("is-faixa-fim", ehFim);
      dia.classList.toggle("is-inicio", ehInicio);
      dia.classList.toggle("is-fim", ehFim && !comPrevia);
      dia.classList.toggle("is-fim-previa", ehFim && comPrevia);
      td.setAttribute("aria-selected", String(!!entrada && (ehInicio || (!!saida && s > entrada && s <= saida))));
      const papel = ehInicio ? ", entrada" : s === saida ? ", saída" : "";
      dia.setAttribute("aria-label", `${dataLonga(s)}${s === hoje ? ", hoje" : ""}${papel}`);
      dia.tabIndex = s === dataFoco ? 0 : -1;
    });
  }

  /* ---------- Calendário: abrir, escolher, fechar ---------- */
  function abrirCalendario(modo, { focar = false } = {}) {
    clearTimeout(esperaFechar);
    // Sem entrada ainda, qualquer campo começa pela entrada
    modoData = modo === "saida" && !reserva.entrada ? "entrada" : modo;
    const alvo = modoData === "saida"
      ? reserva.saida || somarDias(reserva.entrada, 1)
      : reserva.entrada || hojeISO();
    dataFoco = limitar(alvo);
    mesVisivel = inicioDoMes(dataFoco);
    previa = "";

    const estavaFechado = calendario.hidden;
    calendario.hidden = false;
    renderizarMes();
    atualizarDatas();
    if (estavaFechado) {
      requestAnimationFrame(() => calendario.classList.add("is-aberto"));
      // Rola a ficha o mínimo necessário para o calendário inteiro aparecer
      calendario.scrollIntoView({ block: "nearest", behavior: reduzMovimento() ? "auto" : "smooth" });
    }
    if (focar) focarDia(dataFoco);
  }

  function fecharCalendario() {
    clearTimeout(esperaFechar);
    if (calendario.hidden) return;
    const focoDentro = calendario.contains(document.activeElement);
    calendario.classList.remove("is-aberto");
    calendario.hidden = true;
    previa = "";
    atualizarDatas();
    // O foco não pode sumir junto com o calendário: volta para o campo
    if (focoDentro) $(`[data-campo-data="${modoData}"]`).focus({ preventScroll: true });
  }

  function escolherDia(s) {
    clearTimeout(esperaFechar);
    dataFoco = s;
    previa = "";
    if (modoData === "saida" && reserva.entrada) {
      if (s > reserva.entrada) reserva.saida = s;
      else { reserva.entrada = s; reserva.saida = ""; } // antes da entrada: recomeça por ele
    } else {
      reserva.entrada = s;
      if (reserva.saida && reserva.saida <= s) reserva.saida = "";
      modoData = "saida";
    }
    atualizarDatas();

    // Período completo: deixa ver a faixa por um instante e recolhe
    if (reserva.entrada && reserva.saida) {
      esperaFechar = setTimeout(fecharCalendario, reduzMovimento() ? 0 : 380);
    }
  }

  function focarDia(s) {
    dataFoco = s;
    if (noMesVisivel(s)) pintarDias();
    else { mesVisivel = inicioDoMes(s); renderizarMes(); }
    $(`[data-dia="${s}"]`, calDias)?.focus();
  }

  function mudarMes(n) {
    const botao = n < 0 ? calAnt : calProx;
    const tinhaFoco = document.activeElement === botao;
    mesVisivel = new Date(mesVisivel.getFullYear(), mesVisivel.getMonth() + n, 1);
    dataFoco = limitar(somarMeses(dataFoco, n));
    if (!noMesVisivel(dataFoco)) dataFoco = limitar(iso(mesVisivel));
    renderizarMes();
    // Chegou no limite: o botão desabilitado perderia o foco
    if (tinhaFoco && botao.disabled) (n < 0 ? calProx : calAnt).focus();
  }

  // Campos e dica sempre em dia com a escolha (e o link do WhatsApp também)
  function atualizarDatas() {
    const { entrada, saida } = reserva;
    const aberto = !calendario.hidden;

    valorEntrada.textContent = entrada ? dataCurta(entrada) : "Adicionar data";
    valorSaida.textContent = saida ? dataCurta(saida) : "Adicionar data";
    valorEntrada.classList.toggle("is-vazio", !entrada);
    valorSaida.classList.toggle("is-vazio", !saida);
    caixaDatas.classList.toggle("is-editando", aberto);
    camposData.forEach((b) => {
      const qual = b.dataset.campoData;
      const valor = reserva[qual];
      b.classList.toggle("is-ativo", aberto && qual === modoData);
      b.setAttribute("aria-expanded", String(aberto));
      b.setAttribute("aria-label", `${qual === "entrada" ? "Entrada" : "Saída"}: ${valor ? dataLonga(valor) : "escolher data"}`);
    });

    const total = entrada && saida ? plural(noites(entrada, saida), "noite") : "";
    calDica.textContent = !entrada
      ? "Escolha o dia da entrada."
      : !saida
        ? `Entrada ${dataCurta(entrada)}. Agora escolha a saída.`
        : `${total} · ${dataCurta(entrada)} até ${dataCurta(saida)}`;
    calLimpar.setAttribute("aria-disabled", String(!entrada));
    notaNoites.textContent = total ? `${total} · você recebe disponibilidade e valores.` : NOTA_PADRAO;

    if (aberto) pintarDias();
    atualizarEnvio();
  }

  // Tocar num campo abre o calendário nele; tocar de novo fecha
  camposData.forEach((b) =>
    b.addEventListener("click", (e) => {
      const modo = b.dataset.campoData;
      if (!calendario.hidden && modoData === modo) { fecharCalendario(); return; }
      // e.detail === 0: veio do teclado → o foco já entra no calendário
      abrirCalendario(modo, { focar: e.detail === 0 });
    })
  );

  calDias.addEventListener("click", (e) => {
    const b = e.target.closest("[data-dia]");
    if (b && b.getAttribute("aria-disabled") !== "true") escolherDia(b.dataset.dia);
  });

  // Prévia da faixa: segue o mouse e o foco do teclado
  calDias.addEventListener("pointerover", (e) => {
    const b = e.target.closest("[data-dia]");
    const s = b && b.getAttribute("aria-disabled") !== "true" ? b.dataset.dia : "";
    if (s !== previa) { previa = s; pintarDias(); }
  });
  calDias.addEventListener("pointerleave", () => {
    const s = calDias.contains(document.activeElement) ? dataFoco : "";
    if (s !== previa) { previa = s; pintarDias(); }
  });
  calDias.addEventListener("focusin", (e) => {
    const b = e.target.closest("[data-dia]");
    if (!b) return;
    dataFoco = previa = b.dataset.dia;
    pintarDias();
  });

  calDias.addEventListener("keydown", (e) => {
    const passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const diaSemana = deIso(dataFoco).getDay();
    let alvo = "";
    if (passo) alvo = somarDias(dataFoco, passo);
    else if (e.key === "Home") alvo = somarDias(dataFoco, -diaSemana);
    else if (e.key === "End") alvo = somarDias(dataFoco, 6 - diaSemana);
    else if (e.key === "PageUp") alvo = somarMeses(dataFoco, -1);
    else if (e.key === "PageDown") alvo = somarMeses(dataFoco, 1);
    if (!alvo) return;
    e.preventDefault();
    focarDia(limitar(alvo));
  });

  calAnt.addEventListener("click", () => mudarMes(-1));
  calProx.addEventListener("click", () => mudarMes(1));
  $("[data-cal-fechar]").addEventListener("click", fecharCalendario);
  calLimpar.addEventListener("click", () => {
    if (calLimpar.getAttribute("aria-disabled") === "true") return;
    clearTimeout(esperaFechar);
    reserva.entrada = reserva.saida = "";
    modoData = "entrada";
    previa = "";
    atualizarDatas();
  });

  /* ---------- Hóspedes (menos / mais) ---------- */
  function atualizarHospedes() {
    const n = reserva.hospedes;
    hospValor.innerHTML = `${n}<span class="sr"> ${n === 1 ? "hóspede" : "hóspedes"}</span>`;
    // aria-disabled (e não disabled): o botão continua com o foco no limite
    hospMenos.setAttribute("aria-disabled", String(n <= 1));
    hospMais.setAttribute("aria-disabled", String(n >= limiteHospedes));
    hospMax.hidden = !hospMax.textContent;
    atualizarEnvio();
  }
  hospMenos.addEventListener("click", () => {
    if (reserva.hospedes > 1) { reserva.hospedes--; atualizarHospedes(); }
  });
  hospMais.addEventListener("click", () => {
    if (reserva.hospedes < limiteHospedes) { reserva.hospedes++; atualizarHospedes(); }
  });

  /* ---------- Link do WhatsApp ---------- */
  // Reescrito a cada mudança: o botão sempre leva a mensagem atual
  function atualizarEnvio() {
    if (!imovelAtual) return;
    botaoEnviar.href = linkWhats(mensagemPedido(imovelAtual, reserva));
  }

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
  // "@perfil" tirado do próprio link do Instagram
  const perfilInsta = (config.instagram.match(/instagram\.com\/([^/?#]+)/i) || [])[1];
  $$("[data-instagram-texto]").forEach((el) => (el.textContent = perfilInsta ? `@${perfilInsta}` : ""));
  $$("[data-email]").forEach((a) => {
    if (!config.email) { a.hidden = true; return; }
    a.href = `mailto:${config.email}`;
    a.textContent = config.email;
  });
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
