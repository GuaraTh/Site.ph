
document.getElementById('cadastroForm').addEventListener('submit', async function(event) {
    event.preventDefault(); // Impede o envio padrão do formulário

    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const telefone = document.getElementById('telefone').value.trim();
    const cpf = document.getElementById('cpf').value.trim();
    const messageDiv = document.getElementById('message');
    const token = localStorage.getItem('token'); // Recupera o token JWT

    // Validação básica no frontend
    if (!nome || !email || !telefone || !cpf) {
        messageDiv.textContent = 'Todos os campos são obrigatórios.';
        messageDiv.style.color = 'red';
        return;
    }

    if (!token) {
        messageDiv.textContent = 'Você precisa estar logado para cadastrar clientes.';
        messageDiv.style.color = 'red';
        return;
    }

    // Limpa mensagens anteriores
    messageDiv.textContent = '';

    try {
        const response = await fetch('/api/clientes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ nome, email, telefone, cpf })
        });

        const data = await response.json();

        if (response.ok) {
            messageDiv.textContent = data.message || 'Cliente cadastrado com sucesso!';
            messageDiv.style.color = 'green';
            document.getElementById('cadastroForm').reset();
        } else {
            messageDiv.textContent = data.error || 'Erro ao cadastrar cliente.';
            messageDiv.style.color = 'red';
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
        messageDiv.textContent = 'Erro de conexão. Tente novamente.';
        messageDiv.style.color = 'red';
    }
});
