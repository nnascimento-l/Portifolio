(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const pad = (n) => String(n).padStart(2, "0");
  const norm = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const pid = (p) => p.id || norm(p.titulo).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fx = !reduceMotion && matchMedia("(hover: hover) and (pointer: fine) and (min-width: 769px)").matches;

  const line = (body) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square" aria-hidden="true"><path d="M5 5l14 14M19 9v10H9"/></svg>',
    busca: line('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    codigo: line('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>'),
    usuario: line('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/>'),
    email: line('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
    whatsapp: line('<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3l-4.5 1.2z"/><path d="M9 8.6c.3 2.8 2.6 5.1 5.5 5.9l1.2-1.4-2-1-.9.6c-.9-.4-1.7-1.2-2.1-2.1l.6-.9-1-2z"/>'),
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.2 8.6H2.4V21h2.8V8.6zM3.8 3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM21.6 14.2c0-3.3-1.8-5.8-4.7-5.8-1.5 0-2.6.8-3.1 1.6V8.6H11V21h2.8v-6.4c0-1.7.8-2.8 2.2-2.8 1.3 0 2 .9 2 2.8V21h2.8z"/></svg>',
    github: line('<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 7.2v9.6M18 10.2c0 4-6 3-12 6.2"/>'),
  };

  const svgNode = (html) => {
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    return tpl.content.firstChild;
  };
  const icon = (name, className) => {
    const node = svgNode(ICON[name] || ICON.arrow);
    if (className) node.setAttribute("class", className);
    return node;
  };
  const arrowMark = () => {
    const wrap = el("span", "arrow");
    wrap.setAttribute("aria-hidden", "true");
    wrap.appendChild(icon("arrow"));
    return wrap;
  };

  const load = (path) =>
    fetch(path).then((response) => {
      if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
      return response.json();
    });
  const safeLoad = (path) =>
    load(path).catch((error) => {
      console.error(error);
      return null;
    });

  const showError = (container, fileName) =>
    container.replaceChildren(
      el(
        "p",
        "state state--error",
        `Não foi possível carregar ${fileName}. Se você abriu o arquivo direto do computador, use o tools/iniciar-servidor.bat (ou a extensão Live Server do VS Code) ou publique no GitHub Pages ou na Vercel.`
      )
    );

  function lettering(target, text, start = 0) {
    if (!fx) {
      target.textContent = text;
      return start;
    }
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

  function decode(node, text) {
    node.textContent = text;
    if (!fx) return;
    const noise = "01<>/{}_-+*#";
    let frame = 0;
    const step = () => {
      const done = ++frame / 1.6;
      node.textContent = [...text].map((c, i) => (c === " " || c === "/" || i < done ? c : noise[Math.floor(Math.random() * noise.length)])).join("");
      if (done < text.length) setTimeout(step, 30);
      else node.textContent = text;
    };
    node.textContent = " ".repeat(text.length);
    setTimeout(step, 150);
  }

  function typeLoop(node, words) {
    node.setAttribute("aria-label", words.join(" e "));
    if (!fx) {
      node.textContent = words.join(" | ");
      return;
    }
    let w = 0;
    let i = 0;
    let erasing = false;
    const tick = () => {
      const word = words[w];
      if (!erasing) {
        node.textContent = word.slice(0, ++i);
        if (i === word.length) {
          erasing = true;
          return setTimeout(tick, 1800);
        }
        return setTimeout(tick, 80);
      }
      node.textContent = word.slice(0, --i);
      if (i === 0) {
        erasing = false;
        w = (w + 1) % words.length;
        return setTimeout(tick, 350);
      }
      return setTimeout(tick, 40);
    };
    setTimeout(tick, 700);
  }

  function sectionHead(id, title, index, total) {
    const section = $(`#${id}`);
    const heading = $(".title", section);
    const letters = el("span", "title__text");
    letters.setAttribute("aria-hidden", "true");
    lettering(letters, title);
    heading.setAttribute("aria-label", title);
    heading.replaceChildren(letters, arrowMark());
    const eyebrow = $(".eyebrow", section);
    eyebrow.dataset.text = `seção ${pad(index)}/${pad(total)}`;
    eyebrow.textContent = eyebrow.dataset.text;
  }

  const siteShell = $("#site");
  const intro = $("#intro");

  function setIntro(active) {
    document.body.classList.toggle("is-intro", active);
    intro.classList.toggle("is-hidden", !active);
    intro.inert = !active;
    siteShell.inert = active;
  }

  function jumpTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    history.replaceState(null, "", `#${id}`);
    target.scrollIntoView({ behavior: "instant", block: "start" });
  }

  function closeIntro(id) {
    setIntro(false);
    try {
      sessionStorage.setItem("introVista", "1");
    } catch (error) {
      console.warn(error);
    }
    if (id) jumpTo(id);
    else window.scrollTo(0, 0);
  }

  function buildIntro(data) {
    const icons = $("#introIcons");
    (data.atalhos || []).forEach((item) => {
      const a = el("a", "icon-btn");
      a.href = item.url;
      a.title = item.rotulo;
      a.setAttribute("aria-label", item.rotulo);
      if (/^https?:/.test(item.url)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      } else if (item.url.startsWith("#")) {
        a.addEventListener("click", (event) => {
          event.preventDefault();
          closeIntro(item.url.slice(1));
        });
      }
      a.appendChild(icon(item.icone));
      icons.appendChild(a);
    });

    const title = $("#introTitle");
    let n = 0;
    const lines = (data.titulo || []).map((text, k, all) => {
      const span = el("span", "intro__line");
      span.setAttribute("aria-hidden", "true");
      n = lettering(span, text, n);
      if (k === all.length - 1) {
        span.insertAdjacentHTML(
          "beforeend",
          '<svg class="scribble" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 11 C 50 3, 95 15, 150 8 S 245 13, 297 5"/></svg>'
        );
      }
      return span;
    });
    if (lines.length) {
      title.setAttribute("aria-label", data.titulo.join(" "));
      title.replaceChildren(...lines);
    }
    if (data.botao) $("#startLabel").textContent = data.botao;
  }

  function buildNav(menu) {
    const list = $("#navList");
    menu.forEach((item) => {
      const li = el("li");
      const a = el("a");
      const roll = el("span", "roll");
      roll.dataset.text = item.rotulo;
      roll.appendChild(el("span", "", item.rotulo));
      a.href = item.ancora;
      a.appendChild(roll);
      li.appendChild(a);
      list.appendChild(li);
    });

    const nav = $("#nav");
    const toggle = $("#navToggle");
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    list.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
  }

  function watchSections() {
    const links = new Map($$("#navList a").map((a) => [a.getAttribute("href").slice(1), a]));
    const sections = $$("main > section");

    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach((node) => node.classList.add("is-in"));
      return;
    }

    const current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.removeAttribute("aria-current"));
          const active = links.get(entry.target.id);
          if (active) active.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => current.observe(section));

    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          const eyebrow = $(".eyebrow", entry.target);
          if (eyebrow && eyebrow.dataset.text) decode(eyebrow, eyebrow.dataset.text);
          reveal.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    $$(".reveal").forEach((node) => (reduceMotion ? node.classList.add("is-in") : reveal.observe(node)));
  }

  function renderInicio(site) {
    typeLoop($("#homeRoles"), site.funcoes);
    $("#homeYear").textContent = site.ano;
    $("#homeLogo").src = site.logo;

    const title = $("#homeTitle");
    title.setAttribute("aria-label", site.inicio.titulo);
    const letters = el("span", "folder__letters");
    letters.setAttribute("aria-hidden", "true");
    lettering(letters, site.inicio.titulo);
    title.replaceChildren(letters);

    const index = $("#homeIndex");
    site.menu.slice(1).forEach((item, k) => {
      const li = el("li");
      const a = el("a");
      a.href = item.ancora;
      a.append(el("span", "num", pad(k + 2)), el("span", "name", item.rotulo), icon("arrow", "go"));
      li.appendChild(a);
      index.appendChild(li);
    });

    $("#homeSign").replaceChildren(el("b", "", site.nome.toUpperCase()), el("i", "", "|"), document.createTextNode(site.formacao));
    const footer = $("#footerText");
    footer.append(el("b", "", site.nome.toUpperCase()), ` | ${site.formacao}`);
  }

  function renderSobre(data, projects, certs) {
    const prose = $("#aboutText");
    data.paragrafos.forEach((text) => prose.appendChild(el("p", "", text)));

    const cv = $("#cvBtn");
    if (data.curriculo) {
      cv.href = data.curriculo.arquivo;
      $("span", cv).textContent = data.curriculo.rotulo;
    }

    const totalCerts = (certs || []).reduce((sum, group) => sum + (group.itens ? group.itens.length : 0), 0);
    const stats = $("#stats");
    [[(projects || []).length, "Projetos"], [totalCerts, "Certificados"]]
      .filter(([n]) => n > 0)
      .forEach(([n, label]) => {
        const li = el("li", "stat");
        li.append(el("strong", "", String(n)), el("span", "", label));
        stats.appendChild(li);
      });
  }

  function renderSkills(groups) {
    const box = $("#skillsBox");
    if (!groups) return showError(box, "skills.json");
    let n = 0;
    groups.forEach((group) => {
      const section = el("section", "skill-group");
      section.appendChild(el("h3", "sub", group.categoria));
      const list = el("ul", "rings");
      (group.itens || []).forEach((raw) => {
        const skill = typeof raw === "string" ? { nome: raw } : raw;
        const li = el("li", "ring");
        const dial = el("div", "ring__dial");
        dial.appendChild(
          svgNode('<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring__base" cx="50" cy="50" r="46"/><circle class="ring__mark" cx="50" cy="50" r="46" pathLength="200"/></svg>')
        );
        dial.firstChild.style.setProperty("--rot", `${-70 + ((n++ * 47) % 80)}deg`);
        if (skill.icone) {
          const img = el("img");
          img.src = skill.icone;
          img.alt = "";
          img.width = 34;
          img.height = 34;
          img.loading = "lazy";
          img.decoding = "async";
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
  }

  function renderCerts(groups) {
    const box = $("#certsBox");
    if (!groups) return showError(box, "certificates.json");
    groups.forEach((group) => {
      const col = el("section");
      col.appendChild(el("h3", "sub", group.instituicao));
      const list = el("ul");
      (group.itens || []).forEach((item) => list.appendChild(el("li", "", item.titulo)));
      col.appendChild(list);
      box.appendChild(col);
    });
  }

  function renderContato(site) {
    const data = site.contato;
    const prose = $("#contactText");
    data.paragrafos.forEach((text) => prose.appendChild(el("p", "", text)));
    const list = $("#contactList");
    data.links.forEach((item) => {
      const li = el("li");
      const a = el("a");
      a.href = item.url;
      if (/^https?:/.test(item.url)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      const ico = el("span", "contact__ico");
      ico.setAttribute("aria-hidden", "true");
      ico.appendChild(icon(item.tipo));
      a.append(ico, el("span", "", item.valor));
      li.appendChild(a);
      list.appendChild(li);
    });
    if (site.foto) $("#contactPhoto").src = site.foto;
  }

  function renderProjects(projects, data) {
    const box = $("#projectsBox");
    if (!projects) return showError(box, "projects.json");

    const shelf = el("ul", "shelf");
    const entries = projects.map((p) => {
      const li = el("li", "shelf__cell");
      const a = el("a", "shelf__item");
      a.href = `#projeto-${pid(p)}`;
      a.dataset.id = pid(p);
      a.setAttribute("aria-label", `Abrir projeto ${p.titulo}`);

      const stage = el("span", "shelf__stage");
      const frame = el("span", "shelf__img");
      const img = el("img");
      img.src = p.miniatura || p.imagem;
      img.alt = "";
      img.width = 320;
      img.height = 200;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => img.remove());
      frame.appendChild(img);
      stage.append(frame, el("span", "shelf__glass"));

      const label = el("span", "shelf__label");
      label.appendChild(el("b", "", p.titulo));
      if (p.tipo) label.appendChild(el("small", "", p.tipo));

      a.append(stage, label);
      li.appendChild(a);
      shelf.appendChild(li);
      return { li, text: norm([p.titulo, p.tipo, p.resumo, p.descricao, (p.tags || []).join(" ")].join(" ")) };
    });

    const empty = el("li", "shelf__empty", (data.busca && data.busca.vazio) || "Nenhum projeto encontrado.");
    empty.hidden = true;
    shelf.appendChild(empty);
    box.appendChild(shelf);

    const input = $("#projectSearch");
    const filtrar = () => {
      const terms = norm(input.value).split(/\s+/).filter(Boolean);
      let visible = 0;
      entries.forEach(({ li, text }) => {
        const ok = terms.every((t) => text.includes(t));
        li.hidden = !ok;
        if (ok) visible++;
      });
      empty.hidden = visible > 0;
    };
    input.addEventListener("input", filtrar);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        input.value = "";
        filtrar();
      }
    });
    document.addEventListener("keydown", (event) => {
      const typing = /^(input|textarea|select)$/i.test(document.activeElement.tagName);
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !$("#projectModal").open) {
        event.preventDefault();
        input.focus();
      }
    });

    const modal = setupModal(projects);
    shelf.addEventListener("click", (event) => {
      const link = event.target.closest("a.shelf__item");
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      modal.open(link.dataset.id);
    });
    return modal;
  }

  function setupModal(projects) {
    const dialog = $("#projectModal");
    const body = $("#modalBody");

    const external = (href, label) => {
      const a = el("a", "pill");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.append(el("span", "", label), icon("arrow"));
      return a;
    };
    const cover = (src, alt, fallback) => {
      const fig = el("figure", "cover");
      const img = el("img");
      img.src = src;
      img.alt = alt;
      img.decoding = "async";
      if (fallback) img.addEventListener("error", () => { img.src = fallback; }, { once: true });
      fig.appendChild(img);
      return fig;
    };
    const pagerLink = (target, label, slot) => {
      const b = el("button", `pager__${slot}`);
      b.type = "button";
      b.dataset.id = pid(target);
      b.append(label, el("b", "", target.titulo));
      return b;
    };

    function build(index) {
      const p = projects[index];
      const frag = document.createDocumentFragment();
      const title = el("h3", "modal__title", p.titulo);
      title.id = "modalTitle";
      frag.appendChild(title);
      const sub = [p.tipo, (p.tags || []).join(" · ")].filter(Boolean).join("  /  ");
      if (sub) frag.appendChild(el("p", "project-sub", sub));

      const detail = el("div", "detail");
      const media = el("div", "detail__media");
      media.appendChild(cover(p.imagem || p.miniatura, `Capa do projeto ${p.titulo}`, p.miniatura));
      if (p.galeria && p.galeria.length) {
        const gallery = el("div", "gallery");
        p.galeria.forEach((src) => gallery.appendChild(cover(src, "")));
        media.appendChild(gallery);
      }

      const info = el("div", "detail__info");
      if (p.descricao) info.appendChild(el("p", "lead", p.descricao));
      const actions = el("div", "actions");
      if (p.deploy) actions.appendChild(external(p.deploy, "Ver online"));
      if (p.github) actions.appendChild(external(p.github, "Repositório"));
      if (actions.childElementCount) info.appendChild(actions);
      detail.append(media, info);
      frag.appendChild(detail);

      const pager = el("nav", "pager");
      pager.setAttribute("aria-label", "Outros projetos");
      if (index > 0) pager.appendChild(pagerLink(projects[index - 1], "Anterior", "prev"));
      const all = el("button", "pager__all");
      all.type = "button";
      all.dataset.close = "";
      all.append("Lista", el("b", "", "Todos os projetos"));
      pager.appendChild(all);
      if (index < projects.length - 1) pager.appendChild(pagerLink(projects[index + 1], "Próximo", "next"));
      frag.appendChild(pager);
      return frag;
    }

    function open(id) {
      const index = projects.findIndex((p) => pid(p) === id);
      if (index < 0) return false;
      body.replaceChildren(build(index));
      body.scrollTop = 0;
      if (!dialog.open) dialog.showModal();
      document.body.classList.add("is-locked");
      history.replaceState(null, "", `#projeto-${id}`);
      return true;
    }

    dialog.addEventListener("close", () => {
      document.body.classList.remove("is-locked");
      history.replaceState(null, "", "#projetos");
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.closest("#modalClose") || event.target.closest("[data-close]")) {
        dialog.close();
        return;
      }
      const next = event.target.closest("button[data-id]");
      if (next) open(next.dataset.id);
    });

    return { open };
  }

  async function init() {
    $$("[data-icon]").forEach((node) => node.replaceWith(icon(node.dataset.icon, node.className)));

    const [site, projects, skills, certs] = await Promise.all([
      safeLoad("data/site.json"),
      safeLoad("data/projects.json"),
      safeLoad("data/skills.json"),
      safeLoad("data/certificates.json"),
    ]);

    const hash = decodeURIComponent(location.hash.slice(1));
    let seen = false;
    try {
      seen = sessionStorage.getItem("introVista") === "1";
    } catch (error) {
      seen = false;
    }
    const skipIntro = Boolean(hash) || seen;

    if (!site) {
      setIntro(false);
      showError($("#conteudo"), "site.json");
      return;
    }

    setIntro(!skipIntro);
    $("#startBtn").addEventListener("click", () => closeIntro());
    buildIntro(site.intro);
    buildNav(site.menu);

    renderInicio(site);
    renderSobre(site.sobre, projects, certs);
    renderSkills(skills);
    const modal = renderProjects(projects, site.projetos);
    renderCerts(certs);
    renderContato(site);

    ["sobre", "habilidades", "projetos", "certificados", "contato"].forEach((id) => {
      const index = site.menu.findIndex((m) => m.ancora === `#${id}`);
      if (index >= 0) sectionHead(id, site[id].titulo, index + 1, site.menu.length);
    });
    $("#skillsLead").textContent = site.habilidades.texto;
    $("#projectsLead").textContent = site.projetos.texto;
    $("#certsLead").textContent = site.certificados.texto;
    if (site.projetos.busca) $("#projectSearch").placeholder = site.projetos.busca.placeholder;

    document.title = `${site.nome} | ${site.funcoes.join(" & ")}`;
    watchSections();

    if (hash.startsWith("projeto-") && modal) {
      jumpTo("projetos");
      modal.open(hash.slice("projeto-".length));
    } else if (hash) {
      jumpTo(hash);
    }
  }

  init();
})();
