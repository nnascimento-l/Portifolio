/* =========================================================
   Portfólio Lucas Nascimento: comportamento compartilhado
   Cada página tem <body data-page="..."> e este arquivo
   monta o menu, o rodapé e o conteúdo vindo dos JSON.
   ========================================================= */
(() => {
  "use strict";

  /* ---------- utilitários ---------- */
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let SITE = null;

  /* Quebra um texto em letras (para o efeito de entrada e o hover) */
  function splitLetters(target, text, start = 0) {
    let i = start;
    text.split(" ").forEach((word, w, all) => {
      const wordEl = el("span", "w");
      [...word].forEach((ch) => {
        const c = el("span", "ch", ch);
        c.style.setProperty("--i", i++);
        wordEl.appendChild(c);
      });
      target.appendChild(wordEl);
      if (w < all.length - 1) target.appendChild(document.createTextNode(" "));
    });
    return i;
  }

  /* Texto que "decodifica" (só em fonte monoespaçada, para a largura não pular) */
  function decode(node, text, delay = 0) {
    node.textContent = text;
    if (reduceMotion) return;
    const noise = "01<>/{}_-+*#";
    let frame = 0;
    const step = () => {
      frame++;
      const done = frame / 1.6;
      node.textContent = [...text]
        .map((c, i) => (c === " " || c === "/" || i < done ? c : noise[Math.floor(Math.random() * noise.length)]))
        .join("");
      if (done < text.length) setTimeout(step, 30);
      else node.textContent = text;
    };
    node.textContent = " ".repeat(text.length);
    setTimeout(step, delay);
  }

  /* Máquina de escrever que alterna entre as palavras */
  function typeLoop(node, words) {
    node.setAttribute("aria-label", words.join(" e "));
    if (reduceMotion) {
      node.textContent = words.join(" | ");
      return;
    }
    let w = 0;
    let i = 0;
    let erasing = false;
    const tick = () => {
      const word = words[w];
      if (!erasing) {
        i++;
        node.textContent = word.slice(0, i);
        if (i === word.length) {
          erasing = true;
          return setTimeout(tick, 1800);
        }
        return setTimeout(tick, 80);
      }
      i--;
      node.textContent = word.slice(0, i);
      if (i === 0) {
        erasing = false;
        w = (w + 1) % words.length;
        return setTimeout(tick, 350);
      }
      return setTimeout(tick, 40);
    };
    setTimeout(tick, 700);
  }

  const pad = (n) => String(n).padStart(2, "0");

  const svg = (html, className) => {
    const wrap = el("span", className);
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = html;
    return wrap;
  };

  async function loadJSON(path) {
    const response = await fetch(`${path}?t=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  function showError(container, fileName) {
    container.replaceChildren(
      el(
        "p",
        "state state--error",
        `Não foi possível carregar ${fileName}. Se você abriu o arquivo direto do computador, ` +
          "use o iniciar-servidor.bat (ou a extensão Live Server do VS Code) ou publique no GitHub Pages ou na Vercel."
      )
    );
  }

  const ICON = {
    busca:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
    codigo:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/></svg>',
    usuario:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/></svg>',
    globo:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    arrow:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"><path d="M5 5l14 14M19 9v10H9"/></svg>',
    email:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    whatsapp:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3l-4.5 1.2z"/><path d="M9 8.6c.3 2.8 2.6 5.1 5.5 5.9l1.2-1.4-2-1-.9.6c-.9-.4-1.7-1.2-2.1-2.1l.6-.9-1-2z"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.2 8.6H2.4V21h2.8V8.6zM3.8 3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM21.6 14.2c0-3.3-1.8-5.8-4.7-5.8-1.5 0-2.6.8-3.1 1.6V8.6H11V21h2.8v-6.4c0-1.7.8-2.8 2.2-2.8 1.3 0 2 .9 2 2.8V21h2.8z"/></svg>',
    github:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 7.2v9.6M18 10.2c0 4-6 3-12 6.2"/></svg>',
  };

  /* Endereço do projeto: usa "id" do JSON; se esquecer, gera a partir do título */
  const pid = (p) =>
    p.id ||
    String(p.titulo || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  /* ---------- cabeçalho (menu) e rodapé ---------- */
  function buildChrome(site) {
    const current = document.body.dataset.menu || document.body.dataset.page;
    const nav = el("nav", "nav");
    nav.setAttribute("aria-label", "Navegação principal");
    const list = el("ul", "nav__list");
    site.menu.forEach((item) => {
      const li = el("li");
      const a = el("a");
      const roll = el("span", "roll");
      roll.dataset.text = item.rotulo;
      roll.appendChild(el("span", "", item.rotulo));
      a.appendChild(roll);
      a.href = item.pagina;
      if (item.pagina.replace(".html", "") === current) a.setAttribute("aria-current", "page");
      li.appendChild(a);
      list.appendChild(li);
    });
    nav.appendChild(list);

    const skip = el("a", "skip", "Pular para o conteúdo");
    skip.href = "#conteudo";
    document.body.prepend(nav);
    document.body.prepend(skip);

    const footer = el("footer", "footer");
    const wrap = el("div", "wrap");
    const left = el("span");
    const name = el("b", "", site.nome.toUpperCase());
    left.append(name, ` | ${site.formacao}`);
    const here = site.menu.findIndex((m) => m.pagina.replace(".html", "") === current);
    const next = site.menu[here + 1] || site.menu[0];
    const nextLink = el("a", "footer__next");
    nextLink.href = next.pagina;
    nextLink.append(here + 1 < site.menu.length ? `próxima página: ${next.rotulo} ` : "voltar ao início ", svg(ICON.arrow));
    wrap.append(left, nextLink);
    footer.appendChild(wrap);
    document.body.appendChild(footer);

    const scrolled = nav.querySelector('[aria-current="page"]');
    if (scrolled) scrolled.scrollIntoView({ inline: "center", block: "nearest" });
  }

  /* Etiqueta da página + título grande com letras animadas e a seta laranja */
  function titleEl(text, extra = "") {
    const box = document.createDocumentFragment();
    const current = document.body.dataset.menu || document.body.dataset.page;
    const idx = SITE ? SITE.menu.findIndex((m) => m.pagina.replace(".html", "") === current) : -1;
    if (idx >= 0) {
      const tag = el("p", "eyebrow");
      box.appendChild(tag);
      decode(tag, `pág. ${pad(idx + 1)}/${pad(SITE.menu.length)}`, 150);
    }
    const h1 = el("h1", `title ${extra}`.trim());
    h1.setAttribute("aria-label", text);
    const letters = el("span", "title__text");
    letters.setAttribute("aria-hidden", "true");
    splitLetters(letters, text);
    h1.append(letters, svg(ICON.arrow, "arrow"));
    box.appendChild(h1);
    return box;
  }

  function pageShell() {
    const main = document.getElementById("conteudo");
    const wrap = el("div", "wrap page");
    main.appendChild(wrap);
    return wrap;
  }

  function setTitle(site, section) {
    document.title = section ? `${section} | ${site.nome}` : `${site.nome} | ${site.funcoes.join(" & ")}`;
  }

  /* ---------- páginas ---------- */
  const pages = {
    /* Tela inicial: atalhos, título, endereço do site e botão Start */
    intro(site) {
      const data = site.intro;
      const icons = document.getElementById("introIcons");
      (data.atalhos || []).forEach((item) => {
        const a = el("a", "icon-btn");
        a.href = item.url;
        a.title = item.rotulo;
        a.setAttribute("aria-label", item.rotulo);
        if (/^https?:/.test(item.url)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.innerHTML = ICON[item.icone] || ICON.arrow;
        a.firstChild.setAttribute("aria-hidden", "true");
        icons.appendChild(a);
      });

      const title = document.getElementById("introTitle");
      let n = 0;
      const lines = (data.titulo || []).map((linha, k, all) => {
        const span = el("span", "intro__line");
        span.setAttribute("aria-hidden", "true");
        n = splitLetters(span, linha, n);
        if (k === all.length - 1) {
          span.insertAdjacentHTML(
            "beforeend",
            '<svg class="scribble" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 11 C 50 3, 95 15, 150 8 S 245 13, 297 5"/></svg>'
          );
        }
        return span;
      });
      title.setAttribute("aria-label", (data.titulo || []).join(" "));
      title.replaceChildren(...lines);

      const domain = document.getElementById("introDomain");
      if (data.dominio) {
        domain.replaceChildren(svg(ICON.globo), data.dominio);
        domain.hidden = false;
      }

      document.getElementById("startLabel").textContent = data.botao;
      setTitle(site);
    },

    inicio(site) {
      const data = site.inicio;
      typeLoop(document.getElementById("homeRoles"), site.funcoes);
      document.getElementById("homeYear").textContent = site.ano;
      document.getElementById("homeLogo").src = site.logo;
      document.getElementById("homeHintText").textContent = data.dica || "";

      const title = document.getElementById("homeTitle");
      title.setAttribute("aria-label", data.titulo);
      title.replaceChildren();
      const letters = el("span", "folder__letters");
      letters.setAttribute("aria-hidden", "true");
      splitLetters(letters, data.titulo);
      title.appendChild(letters);

      /* Índice dentro da pasta: leva para as outras páginas, como o menu */
      const list = document.getElementById("homeIndex");
      site.menu.slice(1).forEach((item, k) => {
        const li = el("li");
        const a = el("a");
        a.href = item.pagina;
        const num = el("span", "num", pad(k + 2));
        const name = el("span", "name", item.rotulo);
        a.append(num, name, svg(ICON.arrow, "go"));
        li.appendChild(a);
        list.appendChild(li);
      });

      document.getElementById("homeSign").replaceChildren(
        el("b", "", site.nome.toUpperCase()),
        el("i", "", "|"),
        document.createTextNode(site.formacao)
      );
      setTitle(site);
    },

    async sobre(site) {
      const wrap = pageShell();
      const data = site.sobre;
      setTitle(site, data.titulo);
      wrap.appendChild(titleEl(data.titulo));

      const about = el("div", "about");
      const prose = el("div", "prose");
      data.paragrafos.forEach((t) => prose.appendChild(el("p", "", t)));
      const side = el("aside", "about__side");
      about.append(prose, side);
      wrap.appendChild(about);

      const stats = el("ul", "stats");
      stats.setAttribute("aria-label", "Resumo em números");
      side.appendChild(stats);

      if (data.curriculo) {
        const a = el("a", "pill", data.curriculo.rotulo);
        a.href = data.curriculo.arquivo;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        side.appendChild(a);
      }

      try {
        const [projects, certs] = await Promise.all([loadJSON("data/projects.json"), loadJSON("data/certificates.json")]);
        const totalCerts = certs.reduce((sum, g) => sum + (g.itens ? g.itens.length : 0), 0);
        [[projects.length, "Projetos"], [totalCerts, "Certificados"]]
          .filter(([n]) => n > 0)
          .forEach(([n, label]) => {
            const li = el("li", "stat");
            li.append(el("strong", "", String(n)), el("span", "", label));
            stats.appendChild(li);
          });
      } catch (error) {
        console.error(error);
      }
    },

    async habilidades(site) {
      const wrap = pageShell();
      const data = site.habilidades;
      setTitle(site, data.titulo);
      wrap.appendChild(titleEl(data.titulo));
      wrap.appendChild(el("p", "lead", data.texto));
      const box = el("div", "skills");
      wrap.appendChild(box);

      try {
        const groups = await loadJSON("data/skills.json");
        let n = 0;
        groups.forEach((group) => {
          const section = el("section", "skill-group");
          section.appendChild(el("h2", "sub", group.categoria));
          const list = el("ul", "rings");
          (group.itens || []).forEach((raw) => {
            const skill = typeof raw === "string" ? { nome: raw } : raw;
            const li = el("li", "ring");
            const dial = el("div", "ring__dial");
            dial.innerHTML =
              '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring__base" cx="50" cy="50" r="46"/><circle class="ring__mark" cx="50" cy="50" r="46" pathLength="200"/></svg>';
            dial.firstChild.style.setProperty("--rot", `${-70 + ((n++ * 47) % 80)}deg`);
            if (skill.icone) {
              const img = el("img");
              img.src = skill.icone;
              img.alt = "";
              img.width = 34;
              img.height = 34;
              if (skill.claro) img.classList.add("is-light");
              img.addEventListener("error", () => img.replaceWith(el("span", "ring__fallback", skill.nome.charAt(0))));
              dial.appendChild(img);
            } else {
              dial.appendChild(el("span", "ring__fallback", skill.nome.charAt(0)));
            }
            li.append(dial, el("span", "", skill.nome));
            list.appendChild(li);
          });
          section.appendChild(list);
          box.appendChild(section);
        });
      } catch (error) {
        console.error("skills.json:", error);
        showError(box, "skills.json");
      }
    },

    async projetos(site) {
      const wrap = pageShell();
      const data = site.projetos;
      setTitle(site, data.titulo);
      const head = el("div", "page-head");
      const left = el("div");
      left.appendChild(titleEl(data.titulo));
      const side = el("div", "page-head__side");
      const search = el("div", "search");
      const input = el("input");
      input.type = "search";
      input.placeholder = (data.busca && data.busca.placeholder) || "Pesquisar projeto ou tecnologia";
      input.setAttribute("aria-label", "Pesquisar projetos");
      input.autocomplete = "off";
      search.append(svg(ICON.busca, "search__ico"), input, el("kbd", "search__key", "/"));
      side.append(search, el("p", "lead", data.texto));
      head.append(left, side);
      wrap.appendChild(head);
      const box = el("div");
      wrap.appendChild(box);

      try {
        const projects = await loadJSON("data/projects.json");
        const shelf = el("ul", "shelf");
        const entries = [];
        const norm = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        projects.forEach((p) => {
          const li = el("li", "shelf__cell");
          const a = el("a", "shelf__item");
          a.href = `projeto.html?id=${encodeURIComponent(pid(p))}`;
          a.setAttribute("aria-label", `Abrir projeto ${p.titulo}`);

          const stage = el("span", "shelf__stage");
          const frame = el("span", "shelf__img");
          const img = el("img");
          img.src = p.miniatura || p.imagem;
          img.alt = "";
          img.loading = "lazy";
          img.addEventListener("error", () => img.remove());
          frame.appendChild(img);
          stage.append(frame, el("span", "shelf__glass"));

          const label = el("span", "shelf__label");
          label.appendChild(el("b", "", p.titulo));
          if (p.tipo) label.appendChild(el("small", "", p.tipo));

          a.append(stage, label);
          li.appendChild(a);
          entries.push({ li, text: norm([p.titulo, p.tipo, p.resumo, p.descricao, (p.tags || []).join(" ")].join(" ")) });
          shelf.appendChild(li);
        });
        const empty = el("li", "shelf__empty", (data.busca && data.busca.vazio) || "Nenhum projeto encontrado.");
        empty.hidden = true;
        shelf.appendChild(empty);
        box.appendChild(shelf);

        /* busca: filtra enquanto digita (nome, tipo, tecnologia e descrição) */
        const filtrar = () => {
          const termos = norm(input.value).split(/\s+/).filter(Boolean);
          let visiveis = 0;
          entries.forEach(({ li, text }) => {
            const ok = termos.every((t) => text.includes(t));
            li.hidden = !ok;
            if (ok) visiveis++;
          });
          empty.hidden = visiveis > 0;
        };
        input.addEventListener("input", filtrar);
        input.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            input.value = "";
            filtrar();
          }
        });
        document.addEventListener("keydown", (event) => {
          const digitando = /^(input|textarea|select)$/i.test(document.activeElement.tagName);
          if (event.key === "/" && !digitando && !event.metaKey && !event.ctrlKey) {
            event.preventDefault();
            input.focus();
          }
        });

        /* clique: o projeto "vem para frente", os outros apagam e a página abre */
        shelf.addEventListener("click", (event) => {
          const link = event.target.closest("a.shelf__item");
          if (!link || reduceMotion || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          shelf.classList.add("is-leaving");
          link.classList.add("is-picked");
          setTimeout(() => { location.href = link.href; }, 380);
        });
        window.addEventListener("pageshow", () => {
          shelf.classList.remove("is-leaving");
          shelf.querySelectorAll(".is-picked").forEach((n) => n.classList.remove("is-picked"));
        });
      } catch (error) {
        console.error("projects.json:", error);
        showError(box, "projects.json");
      }
    },

    async projeto(site) {
      const wrap = pageShell();
      const id = new URLSearchParams(location.search).get("id");
      try {
        const projects = await loadJSON("data/projects.json");
        const index = projects.findIndex((p) => pid(p) === id);
        if (index < 0) {
          setTitle(site, "Projeto não encontrado");
          wrap.appendChild(titleEl("Projeto não encontrado"));
          const back = el("a", "pill", "Ver todos os projetos");
          back.href = "projetos.html";
          wrap.appendChild(back);
          return;
        }
        const p = projects[index];
        setTitle(site, p.titulo);
        wrap.appendChild(titleEl(p.titulo));

        const subline = [p.tipo, (p.tags || []).join(" · ")].filter(Boolean).join("  /  ");
        if (subline) wrap.appendChild(el("p", "project-sub", subline));

        const detail = el("div", "detail");
        const media = el("div", "detail__media");
        const info = el("div", "detail__info");
        detail.append(media, info);
        wrap.appendChild(detail);

        const cover = el("figure", "cover");
        const img = el("img");
        img.src = p.imagem;
        img.alt = `Capa do projeto ${p.titulo}`;
        cover.appendChild(img);
        media.appendChild(cover);

        if (p.galeria && p.galeria.length) {
          const gallery = el("div", "gallery");
          p.galeria.forEach((src) => {
            const fig = el("figure", "cover");
            const g = el("img");
            g.src = src;
            g.alt = "";
            g.loading = "lazy";
            fig.appendChild(g);
            gallery.appendChild(fig);
          });
          media.appendChild(gallery);
        }

        if (p.descricao) info.appendChild(el("p", "lead", p.descricao));

        const actions = el("div", "actions");
        const ext = (href, label) => {
          const a = el("a", "pill");
          a.href = href;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.append(label, svg(ICON.arrow));
          return a;
        };
        if (p.deploy) actions.appendChild(ext(p.deploy, "Ver online"));
        if (p.github) actions.appendChild(ext(p.github, "Repositório"));
        if (actions.childElementCount) info.appendChild(actions);

        const pager = el("nav", "pager");
        pager.setAttribute("aria-label", "Outros projetos");
        const link = (target, label, slot) => {
          const a = el("a", `pager__${slot}`);
          a.href = `projeto.html?id=${encodeURIComponent(pid(target))}`;
          a.append(label, el("b", "", target.titulo));
          return a;
        };
        if (index > 0) pager.appendChild(link(projects[index - 1], "Anterior", "prev"));
        const all = el("a", "pager__all");
        all.href = "projetos.html";
        all.append("Lista", el("b", "", "Todos os projetos"));
        pager.appendChild(all);
        if (index < projects.length - 1) pager.appendChild(link(projects[index + 1], "Próximo", "next"));
        wrap.appendChild(pager);
      } catch (error) {
        console.error("projects.json:", error);
        showError(wrap, "projects.json");
      }
    },

    async certificados(site) {
      const wrap = pageShell();
      const data = site.certificados;
      setTitle(site, data.titulo);
      wrap.appendChild(titleEl(data.titulo));
      wrap.appendChild(el("p", "lead", data.texto));
      const box = el("div", "certs");
      wrap.appendChild(box);

      try {
        const groups = await loadJSON("data/certificates.json");
        groups.forEach((group) => {
          const col = el("section");
          col.appendChild(el("h2", "sub", group.instituicao));
          const list = el("ul");
          (group.itens || []).forEach((item) => list.appendChild(el("li", "", item.titulo)));
          col.appendChild(list);
          box.appendChild(col);
        });
      } catch (error) {
        console.error("certificates.json:", error);
        showError(box, "certificates.json");
      }
    },

    contato(site) {
      const data = site.contato;
      setTitle(site, "Contato");
      const main = document.getElementById("conteudo");
      const wrap = el("div", "wrap page contact");
      main.appendChild(wrap);

      wrap.insertAdjacentHTML(
        "beforeend",
        '<svg class="contact__lines" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">' +
          '<path d="M0 230 C 120 250, 190 120, 130 80 C 80 50, 40 110, 120 170 C 260 270, 520 220, 700 190 C 880 160, 1010 60, 1200 20"/></svg>'
      );

      wrap.appendChild(titleEl(data.titulo, "title--bold"));
      const prose = el("div", "prose");
      data.paragrafos.forEach((t) => prose.appendChild(el("p", "", t)));
      prose.style.position = "relative";
      prose.style.zIndex = "1";
      wrap.appendChild(prose);

      const list = el("ul", "contact__list");
      data.links.forEach((l) => {
        const li = el("li");
        const a = el("a");
        a.href = l.url;
        if (/^https?:/.test(l.url)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.append(svg(ICON[l.tipo] || ICON.arrow, "contact__ico"), el("span", "", l.valor));
        li.appendChild(a);
        list.appendChild(li);
      });
      wrap.appendChild(list);

      const photo = el("div", "contact__photo");
      const img = el("img");
      img.src = site.foto;
      img.alt = site.nome;
      photo.appendChild(img);
      wrap.appendChild(photo);
    },
  };

  /* ---------- início ---------- */
  document.addEventListener("DOMContentLoaded", async () => {
    const page = document.body.dataset.page;
    try {
      const site = await loadJSON("data/site.json");
      SITE = site;
      if (page !== "intro") buildChrome(site);
      if (pages[page]) await pages[page](site);
    } catch (error) {
      console.error("site.json:", error);
      const target = document.getElementById("conteudo") || document.body;
      showError(target, "site.json");
    }
  });
})();
