const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const toast = $("#toast");
let toastTimer;
function notify(message) {
  $("#toast-message").textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

// Mensagens contextuais dos controles demonstrativos.
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-toast]");
  if (target) notify(target.dataset.toast);
});

// Navegação de demonstração: mantém a estrutura da página e atualiza o contexto.
$$('[data-section]').forEach((button) => {
  button.addEventListener("click", () => {
    const section = button.dataset.section;
    $$(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.section === section));
    $(".breadcrumb strong").textContent = section;
    if (button.classList.contains("nav-item")) notify(`${section} selecionado.`);
    else notify(`A seção ${section.toLowerCase()} está pronta para explorar.`);
    if (window.innerWidth <= 900) $("#sidebar").classList.remove("open");
  });
});

// Menu responsivo.
$("#menu-toggle").addEventListener("click", () => {
  const open = $("#sidebar").classList.toggle("open");
  $("#menu-toggle").setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
});
document.addEventListener("click", (event) => {
  if (window.innerWidth <= 900 && $("#sidebar").classList.contains("open") && !event.target.closest("#sidebar, #menu-toggle")) {
    $("#sidebar").classList.remove("open");
  }
});

// Pesquisa instantânea por nome ou ticker.
const searchInput = $("#asset-search");
searchInput.addEventListener("input", () => {
  const term = searchInput.value.trim().toLocaleLowerCase("pt-BR");
  let visible = 0;
  $$("#asset-rows tr").forEach((row) => {
    const matches = !term || row.dataset.search.toLocaleLowerCase("pt-BR").includes(term);
    row.classList.toggle("filtered-out", !matches);
    if (matches) visible += 1;
  });
  $("#empty-search").style.display = visible ? "none" : "block";
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && $("#asset-dialog").open) closeDialog();
});

// Privacidade visual dos valores na tela.
let valuesHidden = false;
$("#toggle-values").addEventListener("click", () => {
  valuesHidden = !valuesHidden;
  $$(".amount-row strong, .chart-summary strong, .table-value, .allocation-list small, .activity-value").forEach((value) => {
    value.classList.toggle("masked", valuesHidden);
  });
  $("#toggle-values").setAttribute("aria-label", valuesHidden ? "Mostrar valores" : "Ocultar valores");
  notify(valuesHidden ? "Valores ocultados nesta tela." : "Valores visíveis novamente.");
});

// Caminhos SVG e rótulos para os períodos do gráfico.
const chartRanges = {
  "1M": {
    labels: ["04 NOV", "09 NOV", "14 NOV", "19 NOV", "24 NOV", "29 NOV"],
    line: "M0 162 C42 156 62 171 103 144 S162 151 204 128 S260 137 307 115 S362 125 405 96 S462 109 505 93 S567 103 611 76 S664 88 709 61 S758 67 800 38",
    point: [800, 38],
    amount: "R$ 842.650,32",
    trend: "↗ 2,18%",
  },
  "3M": {
    labels: ["SET", "OUT", "OUT", "NOV", "NOV", "DEZ"],
    line: "M0 185 C46 177 73 164 119 167 S172 147 220 148 S268 124 319 137 S368 109 414 119 S465 95 516 106 S570 85 618 84 S673 62 717 72 S764 49 800 38",
    point: [800, 38],
    amount: "R$ 842.650,32",
    trend: "↗ 4,61%",
  },
  "6M": {
    labels: ["JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"],
    line: "M0 178 C38 169 48 151 88 160 S148 168 176 138 S232 146 264 126 S320 111 352 128 S407 101 440 107 S492 89 528 101 S576 77 616 88 S662 65 696 75 S752 48 800 38",
    point: [800, 38],
    amount: "R$ 842.650,32",
    trend: "↗ 7,24%",
  },
  "1A": {
    labels: ["DEZ", "FEV", "ABR", "JUN", "AGO", "OUT", "DEZ"],
    line: "M0 199 C40 193 62 180 102 186 S160 167 201 165 S259 148 302 158 S360 127 400 132 S462 112 503 117 S559 93 601 101 S656 74 701 80 S756 52 800 38",
    point: [800, 38],
    amount: "R$ 842.650,32",
    trend: "↗ 14,82%",
  },
  "Tudo": {
    labels: ["2022", "2023", "2024", "2025", "JAN", "JUN", "DEZ"],
    line: "M0 207 C43 202 65 193 106 195 S164 173 204 182 S263 162 304 156 S359 145 403 149 S462 118 501 125 S561 95 603 105 S658 72 700 84 S755 46 800 38",
    point: [800, 38],
    amount: "R$ 842.650,32",
    trend: "↗ 38,50%",
  },
};
const line = $("#chart-line");
const area = $("#chart-area");
const point = $("#chart-point");
const updateChart = (range) => {
  const data = chartRanges[range];
  line.setAttribute("d", data.line);
  area.setAttribute("d", `${data.line} L800 218 L0 218Z`);
  point.setAttribute("cx", data.point[0]);
  point.setAttribute("cy", data.point[1]);
  $("#chart-total").textContent = data.amount;
  $(".chart-trend").textContent = data.trend;
  $("#chart-labels").innerHTML = data.labels.map((label) => `<span>${label}</span>`).join("");
};
$$('[data-range]').forEach((button) => {
  button.addEventListener("click", () => {
    $$('[data-range]').forEach((item) => item.classList.toggle("selected", item === button));
    updateChart(button.dataset.range);
  });
});

// Adição local de posição para demonstrar estados, formulários e atualização de DOM.
const dialog = $("#asset-dialog");
const form = $("#asset-form");
$("#add-asset").addEventListener("click", () => {
  dialog.showModal();
  document.body.classList.add("no-scroll");
  $("[name=assetName]").focus();
});
function closeDialog() {
  dialog.close();
  document.body.classList.remove("no-scroll");
}
$("#close-dialog").addEventListener("click", closeDialog);
$("#cancel-dialog").addEventListener("click", closeDialog);
dialog.addEventListener("close", () => document.body.classList.remove("no-scroll"));

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const parseCurrency = (value) => Number(value.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
const formatCurrency = (value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("assetName")).trim();
  const ticker = String(data.get("ticker")).trim().toUpperCase() || "NOVO ATIVO";
  const assetClass = String(data.get("assetClass"));
  const amount = parseCurrency(String(data.get("amount")).trim());
  if (!Number.isFinite(amount) || amount <= 0) {
    notify("Informe um valor válido maior que zero.");
    return;
  }
  const classStyle = { "Renda fixa": "", Ações: "equity-tag", Fundos: "fund-tag", Caixa: "" }[assetClass];
  const icon = escapeHTML(ticker.slice(0, 1));
  const row = document.createElement("tr");
  row.dataset.search = `${name} ${ticker} ${assetClass}`.toLocaleLowerCase("pt-BR");
  row.innerHTML = `<td><span class="asset-id"><i class="asset-logo">${icon}</i><span><strong>${escapeHTML(name)}</strong><small>${escapeHTML(ticker)} · NOVO</small></span></span></td><td><span class="class-tag ${classStyle}">${escapeHTML(assetClass)}</span></td><td class="table-value">${formatCurrency(amount)}</td><td><span class="return-positive">—</span></td><td><button class="row-action" data-toast="Posição demonstrativa adicionada à carteira."><svg><use href="#i-chevron"/></svg></button></td>`;
  $("#asset-rows").prepend(row);
  const total = parseCurrency($(".total-card .amount-row strong").dataset.value) + amount;
  const formattedTotal = formatCurrency(total);
  $(".total-card .amount-row strong").dataset.value = formattedTotal;
  $(".total-card .amount-row strong").textContent = formattedTotal;
  $("#chart-total").textContent = formattedTotal;
  $$("#asset-rows tr").forEach((item) => item.classList.remove("filtered-out"));
  searchInput.value = "";
  $("#empty-search").style.display = "none";
  form.reset();
  closeDialog();
  notify(`${name} foi incluído nesta demonstração.`);
});

// Exporta as posições demonstrativas para CSV local.
$("#export-report").addEventListener("click", () => {
  const rows = [["Ativo", "Código", "Classe", "Valor atual", "Rentabilidade"]];
  $$("#asset-rows tr").forEach((row) => {
    const cells = row.querySelectorAll("td");
    if (cells.length) rows.push([
      cells[0].querySelector("strong")?.textContent ?? "",
      cells[0].querySelector("small")?.textContent ?? "",
      cells[1].textContent.trim(),
      cells[2].textContent.trim(),
      cells[3].textContent.trim(),
    ]);
  });
  const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const anchor = Object.assign(document.createElement("a"), { href: url, download: "lume-capital-carteira-demonstrativa.csv" });
  anchor.click();
  URL.revokeObjectURL(url);
  notify("Relatório CSV demonstrativo exportado.");
});
