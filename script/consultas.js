async function consultas() {
  const cpf = document.getElementById('cpf').value.trim().replace(/[^\d]/g, '');
  const email = document.getElementById('email').value.trim();

  if (!cpf || !email) {
    alert('Por favor, preencha CPF e e-mail.');
    return;
  }

  try {
    // Buscar cliente pelo CPF
    const clienteResponse = await fetch(`/api/clientes/${cpf}`);
    const cliente = await clienteResponse.json();

    if (!clienteResponse.ok || cliente.email !== email) {
      alert('CPF ou e-mail inválido.');
      return;
    }

    // Buscar todos os agendamentos
    const agendamentosResponse = await fetch('/api/agendamentos');
    const agendamentos = await agendamentosResponse.json();

    // Filtrar agendamentos do cliente
    const agendamentosDoCliente = agendamentos.filter(a => a.nome_cliente === cliente.nome);

    if (agendamentosDoCliente.length === 0) {
      alert('Nenhum agendamento encontrado.');
      return;
    }

    // Exibir tabela
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('consultas-table').style.display = 'block';

    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';

    agendamentosDoCliente.forEach(ag => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${ag.data}</td>
        <td>${ag.local}</td>
        <td>${ag.servico}</td>
      `;
      row.addEventListener('click', () => {
        document.getElementById('modal-data').textContent = ag.data;
        document.getElementById('modal-local').textContent = ag.local;
        document.getElementById('modal-tipo').textContent = ag.servico;
        document.getElementById('modal').style.display = 'block';
      });
      tbody.appendChild(row);
    });

  } catch (error) {
    console.error('Erro ao buscar agendamentos:', error);
    alert('Erro de conexão. Tente novamente.');
  }
}

function closeModal() {
  document.getElementById('modal').style.display = 'none';
}
