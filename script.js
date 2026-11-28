const participantes = [];

// Elementos da tela
const telaOrganizador = document.getElementById("tela-organizador");
const telaRevelacao = document.getElementById("tela-revelacao");
const nomeInput = document.getElementById("nomeInput");
const grupoInput = document.getElementById("grupoInput");
const btnAdicionar = document.getElementById("btnAdicionar");
const listaParticipantes = document.getElementById("listaParticipantes");
const btnGerarLinks = document.getElementById("btnGerarLinks");
const areaLinks = document.getElementById("areaLinks");
const listaLinks = document.getElementById("listaLinks");

// Verifica ao abrir a página se há um código de sorteio na URL
const parametros = new URLSearchParams(window.location.search);
const codigo = parametros.get("s");

if (codigo) {
  telaOrganizador.classList.add("escondido");
  telaRevelacao.classList.remove("escondido");

  try {
    const dados = JSON.parse(decodeURIComponent(atob(codigo)));
    document.getElementById("nomeParticipante").textContent = dados.de;

    document.getElementById("btnRevelar").addEventListener("click", () => {
      const texto = document.getElementById("textoSorteado");
      texto.textContent = `Você tirou: ${dados.para} 🎉`;
      texto.classList.remove("escondido");
    });
  } catch (e) {
    telaRevelacao.innerHTML = "<p>Link inválido ou corrompido.</p>";
  }
}

// MODO ORGANIZADOR: Adicionar nomes completos e grupos
btnAdicionar.addEventListener("click", () => {
  const nomeCompleto = nomeInput.value.trim();
  const grupo = grupoInput.value.trim().toLowerCase();

  const jaExiste = participantes.some(p => p.nomeCompleto.toLowerCase() === nomeCompleto.toLowerCase());

  if (nomeCompleto && !jaExiste) {
    // Pega APENAS a primeira palavra (primeiro nome)
    const primeiroNome = nomeCompleto.split(" ")[0];

    participantes.push({ nomeCompleto, primeiroNome, grupo });

    // Na sua lista de organização, mostra o nome completo e o grupo
    const li = document.createElement("li");
    li.textContent = grupo ? `${nomeCompleto} (Grupo: ${grupo})` : nomeCompleto;
    listaParticipantes.appendChild(li);

    nomeInput.value = "";
    grupoInput.value = "";
    nomeInput.focus();
  } else if (jaExiste) {
    alert("Esse nome já está na lista!");
  }

  btnGerarLinks.disabled = participantes.length < 3;
});

// Gerar o sorteio respeitando as restrições de família
btnGerarLinks.addEventListener("click", () => {
  let sorteioValido = false;
  let tentativas = 0;
  let recebedores = [];

  while (!sorteioValido && tentativas < 1000) {
    tentativas++;
    recebedores = [...participantes];

    for (let i = recebedores.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [recebedores[i], recebedores[j]] = [recebedores[j], recebedores[i]];
    }

    sorteioValido = participantes.every((doador, index) => {
      const amigo = recebedores[index];
      const tirouASiMesmo = doador.nomeCompleto === amigo.nomeCompleto;
      const mesmaFamilia = doador.grupo !== "" && doador.grupo === amigo.grupo;

      return !tirouASiMesmo && !mesmaFamilia;
    });
  }

  if (!sorteioValido) {
    alert("Não foi possível realizar o sorteio! Verifique se alguma família tem pessoas demais em relação ao total.");
    return;
  }

  listaLinks.innerHTML = "";
  const urlBase = window.location.origin + window.location.pathname;

  // Monta os links individuais usando APENAS o primeiro nome no segredo
  participantes.forEach((doador, index) => {
    const amigoSecreto = recebedores[index].primeiroNome;
    
    const payload = btoa(encodeURIComponent(JSON.stringify({ 
      de: doador.primeiroNome, 
      para: amigoSecreto 
    })));
    const linkIndividual = `${urlBase}?s=${payload}`;

    const li = document.createElement("li");
    li.innerHTML = `<span>Link de <strong>${doador.nomeCompleto}</strong></span>`;
    
    const btnCopiar = document.createElement("button");
    btnCopiar.textContent = "Copiar Link";
    btnCopiar.onclick = () => {
      navigator.clipboard.writeText(linkIndividual);
      btnCopiar.textContent = "Copiado!";
      setTimeout(() => (btnCopiar.textContent = "Copiar Link"), 2000);
    };

    li.appendChild(btnCopiar);
    listaLinks.appendChild(li);
  });

  areaLinks.classList.remove("escondido");
});
