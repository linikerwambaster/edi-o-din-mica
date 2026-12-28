/* Empresarial Digital · site principal
   1) aviso de cookies (LGPD): Pixel da Meta e API de Conversões só ligam depois do "Aceitar"; "Recusar" = nada é medido
   2) mensagem do WhatsApp diz de onde a pessoa veio (Google, Instagram, Facebook ou site)
   3) menu do celular e animação ao rolar */
(function () {
  "use strict";
  var PIXEL = "1845495106464453", CAPI = "/api/capi", PAGINA = "empresarial-digital", CHAVE = "ed-cookies";
  var doc = document.documentElement; doc.classList.add("js");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ler = function () { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
  var gravar = function (v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} };
  var cookie = function (n) { var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : ""; };
  var busca = new URLSearchParams(location.search);

  /* ---------- de onde a pessoa veio (fica só no navegador dela) ---------- */
  var origem = (function () {
    var s = (busca.get("utm_source") || "").toLowerCase();
    if (busca.get("gclid") || busca.get("gbraid") || s.indexOf("google") > -1) return "Google";
    if (s.indexOf("insta") > -1 || s === "ig") return "Instagram";
    if (busca.get("fbclid") || s.indexOf("face") > -1 || s === "fb") return "Facebook";
    var r = document.referrer;
    if (/google\./.test(r)) return "Google";
    if (/instagram\./.test(r)) return "Instagram";
    if (/facebook\.|fb\.com/.test(r)) return "Facebook";
    return "";
  })();
  try { if (origem) sessionStorage.setItem("ed-origem", origem); else origem = sessionStorage.getItem("ed-origem") || ""; } catch (e) {}
  var onde = origem ? "pelo " + origem : "pelo site";
  if (origem) $$("a[href^='https://wa.me/']").forEach(function (a) {
    var u = new URL(a.href), t = u.searchParams.get("text") || "";
    t = t.replace(/Vim pelo site/i, "Vim " + onde + " no site");
    if (t.indexOf("Vim ") === -1) t = t.replace(/^(Olá[^!]*!)/, "$1 Vim " + onde + ".");
    u.searchParams.set("text", t); a.href = u.toString();
  });

  /* ---------- medição: só depois do Aceitar ---------- */
  var ligado = false;
  var enviar = function (nome, dados) {
    if (!ligado) return;
    var id = nome + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
    dados = dados || {};
    window.fbq("track", nome, dados, { eventID: id });
    var corpo = JSON.stringify({ event_name: nome, event_id: id, event_source_url: location.href, fbp: cookie("_fbp"), fbc: cookie("_fbc"), custom_data: dados });
    try { navigator.sendBeacon ? navigator.sendBeacon(CAPI, new Blob([corpo], { type: "text/plain;charset=UTF-8" })) : fetch(CAPI, { method: "POST", body: corpo, keepalive: true }); } catch (e) {}
  };
  var ligar = function () {
    if (ligado) return; ligado = true;
    var fbclid = busca.get("fbclid");
    if (fbclid && !cookie("_fbc")) document.cookie = "_fbc=fb.1." + Date.now() + "." + fbclid + "; path=/; max-age=7776000; SameSite=Lax";
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", PIXEL);
    enviar("PageView");
    enviar("ViewContent", { content_name: PAGINA, content_category: "site" });
  };
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-evento]");
    if (a) enviar(a.getAttribute("data-evento"), { content_name: a.getAttribute("data-origem") || PAGINA });
  });

  /* ---------- aviso de cookies ---------- */
  var aviso = null;
  var fechar = function () { aviso.hidden = true; };
  var escolher = function (v) {
    var antes = ligado; gravar(v); fechar();
    if (v === "aceito") return ligar();
    document.cookie.split(";").forEach(function (c) { var n = c.split("=")[0].trim(); if (/^_(fbp|fbc)$/.test(n)) document.cookie = n + "=; Max-Age=0; path=/"; });
    if (antes) location.reload();
  };
  var abrir = function () {
    if (!aviso) {
      aviso = document.createElement("div"); aviso.className = "cookies"; aviso.setAttribute("role", "region"); aviso.setAttribute("aria-label", "Aviso de cookies");
      aviso.innerHTML = '<p>Posso usar cookies para medir as visitas e os anúncios do site? Você escolhe. <a href="/privacidade">Saiba mais</a></p><div><button type="button">Recusar</button><button type="button">Aceitar</button></div>';
      var b = aviso.querySelectorAll("button");
      b[0].onclick = function () { escolher("recusado"); }; b[1].onclick = function () { escolher("aceito"); };
      document.body.appendChild(aviso);
    }
    aviso.hidden = false;
  };
  document.addEventListener("click", function (e) { if (e.target.closest("[data-cookies]")) { e.preventDefault(); abrir(); } });
  var escolha = ler();
  if (escolha === "aceito") ligar();
  else if (escolha !== "recusado") {
    // espera a pessoa rolar (ou 10 s) para não tapar o título nem o botão do topo
    var t = setTimeout(primeira, 10000);
    var rolou = function () { if (window.scrollY > 250) primeira(); };
    function primeira() { clearTimeout(t); window.removeEventListener("scroll", rolou); if (!aviso) abrir(); }
    window.addEventListener("scroll", rolou, { passive: true });
  }

  /* ---------- topo, menu e animações ---------- */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { var a = menu.classList.toggle("aberto"); burger.setAttribute("aria-expanded", a ? "true" : "false"); burger.textContent = a ? "×" : "☰"; });
    $$("a", menu).forEach(function (l) { l.addEventListener("click", function () { menu.classList.remove("aberto"); burger.textContent = "☰"; burger.setAttribute("aria-expanded", "false"); }); });
  }
  var alvos = $$(".sobe");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) alvos.forEach(function (el) { el.classList.add("dentro"); });
  else {
    var io = new IntersectionObserver(function (itens) { itens.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("dentro"); io.unobserve(it.target); } }); }, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach(function (el) { io.observe(el); });
  }
})();
