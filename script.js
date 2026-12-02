// ===== 1. SELEÇÃO DOS ELEMENTOS DO HTML =====
const container = document.getElementById("container");
const caderno = document.getElementById("caderno");
const btnModo = document.getElementById("btn-modo");
const btnNova = document.getElementById("btn-nova");
const btnExcluir = document.getElementById("btn-excluir");
const btnAnterior = document.getElementById("btn-anterior");
const btnProxima = document.getElementById("btn-proxima");
const indicador = document.getElementById("indicador");

// ===== 2. VARIÁVEIS DE ESTADO =====
const CHAVE = "bloco-de-notas"; // nome sob o qual salvamos no navegador
let paginas = [""];             // lista com o texto de cada página
let atual = 0;                  // índice da página atual (0 = primeira)
let modo = "rolagem";           // "rolagem" ou "pagina"

// ===== 3. SALVAR E CARREGAR (localStorage) =====
// localStorage guarda dados no navegador, mesmo depois de fechar a aba
function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ paginas, atual, modo }));
  } catch (erro) {
    // se o navegador bloquear o armazenamento, o bloco funciona, só não salva
  }
}

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && Array.isArray(salvo.paginas) && salvo.paginas.length > 0) {
      paginas = salvo.paginas;
      atual = Math.min(salvo.atual || 0, paginas.length - 1);
      modo = salvo.modo === "pagina" ? "pagina" : "rolagem";
    }
  } catch (erro) {
    // dados corrompidos: começa com o bloco vazio
  }
}

// ===== 4. DESENHAR AS PÁGINAS =====
// Recria todas as páginas na tela a partir da lista "paginas"
function renderizar() {
  caderno.innerHTML = ""; // limpa o caderno

  paginas.forEach(function (texto, i) {
    const pagina = document.createElement("div");
    pagina.className = "pagina";

    const area = document.createElement("textarea");
    area.value = texto;
    area.placeholder = "Escreva aqui...";

    // Cada vez que o usuário digita, guarda o texto e salva
    area.addEventListener("input", function () {
      paginas[i] = area.value;
      salvar();
    });

    // Ao clicar numa página, ela vira a "atual"
    area.addEventListener("focus", function () {
      atual = i;
      aplicarModo();
      salvar();
    });

    const numero = document.createElement("span");
    numero.className = "num";
    numero.textContent = "Página " + (i + 1);

    pagina.append(area, numero);
    caderno.appendChild(pagina);
  });

  aplicarModo();
}

// ===== 5. APLICAR O MODO ATUAL =====
// Atualiza classes, textos e botões conforme o modo e a página atual
function aplicarModo() {
  // Troca a classe do container: o CSS faz o resto
  container.classList.toggle("modo-pagina", modo === "pagina");
  container.classList.toggle("modo-rolagem", modo === "rolagem");

  btnModo.textContent =
    modo === "pagina" ? "Modo: Virar página" : "Modo: Rolagem";

  // Marca só a página atual como "ativa" (usada no modo Virar página)
  caderno.querySelectorAll(".pagina").forEach(function (p, i) {
    p.classList.toggle("ativa", i === atual);
  });

  indicador.textContent = "Página " + (atual + 1) + " de " + paginas.length;

  // Desativa os botões nas pontas do caderno
  btnAnterior.disabled = atual === 0;
  btnProxima.disabled = atual === paginas.length - 1;
}

// ===== 6. IR PARA OUTRA PÁGINA (com animação) =====
function irPara(novo) {
  if (novo < 0 || novo >= paginas.length) return;

  atual = novo;
  aplicarModo();

  // Reinicia a animação de virar na página nova
  const pagina = caderno.querySelectorAll(".pagina")[atual];
  pagina.classList.remove("virando");
  void pagina.offsetWidth; // força o navegador a "reiniciar" a animação
  pagina.classList.add("virando");

  salvar();
}

// ===== 7. BOTÃO DE ALTERNAR O MODO =====
btnModo.addEventListener("click", function () {
  modo = modo === "rolagem" ? "pagina" : "rolagem";
  aplicarModo();

  // No modo rolagem, leva a tela até a página atual
  if (modo === "rolagem") {
    caderno.querySelectorAll(".pagina")[atual]
      .scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  salvar();
});

// ===== 8. BOTÃO NOVA PÁGINA =====
btnNova.addEventListener("click", function () {
  paginas.push("");              // adiciona uma página em branco
  atual = paginas.length - 1;    // vai para ela
  renderizar();

  const novaPagina = caderno.querySelectorAll(".pagina")[atual];
  novaPagina.scrollIntoView({ behavior: "smooth", block: "nearest" });
  novaPagina.querySelector("textarea").focus();
  salvar();
});

// ===== 9. BOTÃO EXCLUIR PÁGINA =====
btnExcluir.addEventListener("click", function () {
  if (!confirm("Excluir a página " + (atual + 1) + "?")) return;

  if (paginas.length === 1) {
    paginas[0] = "";             // se for a única, só limpa o texto
  } else {
    paginas.splice(atual, 1);    // remove a página da lista
    atual = Math.max(0, atual - 1);
  }
  renderizar();
  salvar();
});

// ===== 10. BOTÕES ANTERIOR E PRÓXIMA =====
btnAnterior.addEventListener("click", function () {
  irPara(atual - 1);
});

btnProxima.addEventListener("click", function () {
  irPara(atual + 1);
});

// ===== 11. INÍCIO =====
// Carrega o que estava salvo e desenha o caderno
carregar();
renderizar();