document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  const tipo = localStorage.getItem("tipo");

  if (!token || tipo !== 'cliente') { // Só permite para clientes
    alert("Acesso negado ou você precisa estar logado como cliente!");
    localStorage.clear(); // Limpa storage inválido
    window.location.href = "login.html";
    return;
  }

  try {
    // 1. Perfil
    const resPerfil = await fetch("http://localhost:3006/api/profile", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const perfil = await resPerfil.json();

    if (!resPerfil.ok) {
      alert(perfil.error || "Erro ao carregar perfil. Faça login novamente.");
      localStorage.clear();
      window.location.href = "login.html";
      return;
    }

    // Preenche o perfil no HTML (ajuste IDs se necessário)
    document.getElementById("user-name").textContent = perfil.nome;
    document.getElementById("user-email").textContent = perfil.email;
    document.getElementById("perfil-nome").textContent = perfil.nome;
    document.getElementById("perfil-email").textContent = perfil.email;
    document.getElementById("perfil-telefone").textContent = perfil.telefone || "Não informado";
    document.getElementById("perfil-tipo").textContent = perfil.tipo;

    // 2. Agendamentos
    const resAg = await fetch("http://localhost:3006/api/agendamentos", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const agendamentos = await resAg.json();
    const tbody = document.getElementById("tbody-agendamentos");
    tbody.innerHTML = "";

    if (resAg.ok && Array.isArray(agendamentos) && agendamentos.length > 0) {
      agendamentos.forEach((ag) => {
        const tr = document.createElement("tr");

        // formatar data/hora
        const dataFormatada = new Date(ag.data).toLocaleDateString("pt-BR");
        const horaFormatada = ag.hora.slice(0, 5);

        tr.innerHTML = `
          <td>${ag.servico}</td>
          <td>${dataFormatada}</td>
          <td>${horaFormatada}</td>
          <td>${ag.status || "Pendente"}</td>
        `;
        tbody.appendChild(tr);
      });
    } else {
      const tr = document.createElement("tr");
      tr.innerHTML = '<td colspan="4" style="text-align:center;">Nenhum agendamento encontrado</td>';
      tbody.appendChild(tr);
    }
  } catch (err) {
    console.error("Erro:", err);
    alert("Erro ao carregar informações do usuário. Faça login novamente.");
    localStorage.clear();
    window.location.href = "login.html";
  }

  // 3. Logout
  const logoutBtn = document.querySelector(".btn-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.clear(); // Limpa token e tipo
      window.location.href = "login.html";
    });
  }
});
