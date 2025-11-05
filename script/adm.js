document.addEventListener('DOMContentLoaded', () => {
  const btnBuscar = document.getElementById('btn-buscar-cliente');
  const formAgendamento = document.getElementById('form-agendamento');
  const tbodyAgendamentos = document.getElementById('tbody-agendamentos');
  const logoutBtn = document.getElementById('logoutBtn');

  const adminEmail = localStorage.getItem('adminEmail') || 'admin@site.com';
  document.querySelector('.user-actions').insertAdjacentHTML('afterbegin', `<span>${adminEmail}</span>`);

  let clienteAtual = null;

  // Função auxiliar para headers com token
  const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  });

  // Buscar cliente pelo CPF
  btnBuscar.addEventListener('click', async () => {
    const cpf = document.getElementById('input-cpf-cliente').value.trim();
    if (!cpf) return alert('Informe um CPF!');

    try {
      const res = await fetch(`/api/clientes/${cpf}`, { headers: getHeaders() });
      if (!res.ok) throw new Error('Erro ao buscar cliente.');
      const cliente = await res.json();

      if (cliente) {
        clienteAtual = cliente;
        document.getElementById('client-name').value = cliente.nome;
        document.getElementById('client-email').value = cliente.email;
      } else {
        alert('Cliente não encontrado.');
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao buscar cliente.');
    }
  });

  // Agendar consulta
  formAgendamento.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!clienteAtual) return alert('Busque um cliente antes de agendar.');

    const data = {
      cpf: clienteAtual.cpf,
      servico: document.getElementById('service').value,
      data: document.getElementById('date').value,
      hora: document.getElementById('time').value,
      observacoes: document.getElementById('notes').value,
    };

    try {
      const res = await fetch('/api/agendamentos', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Erro ao agendar.');
      alert('Agendamento realizado com sucesso!');
      formAgendamento.reset();
      carregarAgendamentos();
      carregarDashboard();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar agendamento.');
    }
  });

  // Carregar agendamentos
  async function carregarAgendamentos() {
    try {
      const res = await fetch('/api/agendamentos', { headers: getHeaders() });
      if (!res.ok) throw new Error();
      const agendamentos = await res.json();

      tbodyAgendamentos.innerHTML = '';
      agendamentos.forEach(a => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${a.nome_cliente}</td>
          <td>${a.servico}</td>
          <td>${a.data}</td>
          <td>${a.hora}</td>
          <td><span class="status-badge ${a.status === 'Confirmado' ? 'status-confirmed' : 'status-pending'}">${a.status}</span></td>
          <td>
            <button class="action-btn btn-edit" data-id="${a.id}">Editar</button>
            <button class="action-btn btn-delete" data-id="${a.id}">Excluir</button>
          </td>
        `;
        tbodyAgendamentos.appendChild(tr);
      });

      // Adicionar event listeners para editar e excluir
      document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => editarAgendamento(e.target.dataset.id));
      });
      document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => excluirAgendamento(e.target.dataset.id));
      });
    } catch {
      tbodyAgendamentos.innerHTML = `<tr><td colspan="6">Erro ao carregar agendamentos.</td></tr>`;
    }
  }

  // Função para editar agendamento
  async function editarAgendamento(id) {
    const novoServico = prompt('Novo serviço:');
    const novaData = prompt('Nova data (YYYY-MM-DD):');
    const novaHora = prompt('Nova hora (HH:MM):');
    const novasObservacoes = prompt('Novas observações:');
    const novoStatus = prompt('Novo status (Pendente/Confirmado):');

    if (!novoServico || !novaData || !novaHora) return alert('Dados incompletos.');

    try {
      const res = await fetch(`/api/agendamentos/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          servico: novoServico,
          data: novaData,
          hora: novaHora,
          observacoes: novasObservacoes,
          status: novoStatus,
        }),
      });
      if (!res.ok) throw new Error('Erro ao editar.');
      alert('Agendamento editado com sucesso!');
      carregarAgendamentos();
      carregarDashboard();
    } catch (err) {
      console.error(err);
      alert('Erro ao editar agendamento.');
    }
  }

  // Função para excluir agendamento
  async function excluirAgendamento(id) {
    if (!confirm('Tem certeza que deseja excluir este agendamento?')) return;

    try {
      const res = await fetch(`/api/agendamentos/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error('Erro ao excluir.');
      alert('Agendamento excluído com sucesso!');
      carregarAgendamentos();
      carregarDashboard();
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir agendamento.');
    }
  }

  // Carregar dados do dashboard
  async function carregarDashboard() {
    try {
      const res = await fetch('/api/dashboard', { headers: getHeaders() });
      if (!res.ok) throw new Error();
      const data = await res.json();

      document.getElementById('totalClientes').textContent = data.totalClientes;
      document.getElementById('agendamentosHoje').textContent = data.agendamentosHoje;
      document.getElementById('proximoAgendamento').textContent = data.proximoAgendamento;
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    }
  }

  // Logout
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('adminEmail');
    localStorage.removeItem('token');
    window.location.href = '/login.html';
  });

  // Carregar dados iniciais
  carregarAgendamentos();
  carregarDashboard();
});