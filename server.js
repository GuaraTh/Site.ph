// ==========================
// 📦 IMPORTAÇÕES
// ==========================
const express = require('express');
const jwt = require('jsonwebtoken');
const path = require('path');
const mysql = require('mysql2');
const cors = require('cors');

// ==========================
// ⚙️ CONFIGURAÇÕES FIXAS
// ==========================
const app = express();
const PORT = 3006;
const SECRET = 'site25'; // Chave JWT

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ==========================
// 💾 CONEXÃO COM MYSQL
// ==========================
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'aluno',
  database: 'site_db'
});

db.connect(err => {
  if (err) {
    console.error('❌ Erro ao conectar no MySQL:', err);
    process.exit(1);
  }
  console.log('✅ Conectado ao MySQL');
});

// ==========================
// 👤 ADMINISTRADOR FIXO
// ==========================
const administrador = {
  id: 1,
  email: 'admin@site.com',
  senha: 'admin123',
  nome: 'Administrador',
  tipo: 'admin'
};

// ==========================
// 🔒 MIDDLEWARE DE AUTENTICAÇÃO
// ==========================
function autenticarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Token não fornecido.' });

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token inválido.' });
    req.user = user;
    next();
  });
}

// ==========================
// 🚦 ROTAS
// ==========================

// Página inicial
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Página de login
app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

// 🔐 Login do administrador
app.post('/api/login', (req, res) => {
  const { email, senha } = req.body;

  if (email === administrador.email && senha === administrador.senha) {
    const token = jwt.sign(
      { userId: administrador.id, tipo: administrador.tipo },
      SECRET,
      { expiresIn: '2h' }
    );
    return res.json({
      message: 'Login realizado com sucesso!',
      token,
      tipo: administrador.tipo,
      nome: administrador.nome
    });
  }

  return res.status(401).json({ error: 'Credenciais inválidas.' });
});

// 👤 Perfil do administrador (protegido)
app.get('/api/admin/profile', autenticarToken, (req, res) => {
  res.json({
    nome: administrador.nome,
    email: administrador.email,
    tipo: administrador.tipo
  });
});

// 🧍 Cadastro de cliente
app.post('/api/clientes', autenticarToken, (req, res) => {
  let { nome, email, telefone, cpf } = req.body;
  cpf = cpf.replace(/[^\d]/g, '');

  if (!nome || !email || !telefone || !cpf) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }

  const sql = 'INSERT INTO clientes (nome, email, telefone, cpf) VALUES (?, ?, ?, ?)';
  db.query(sql, [nome, email, telefone, cpf], (err) => {
    if (err) {
      console.error('❌ Erro ao cadastrar cliente:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'CPF ou email já cadastrado.' });
      }
      return res.status(500).json({ error: 'Erro ao cadastrar cliente.' });
    }
    res.status(201).json({ message: 'Cliente cadastrado com sucesso!' });
  });
});

// 🔎 Buscar cliente por CPF
app.get('/api/clientes/:cpf', autenticarToken, (req, res) => {
  const { cpf } = req.params;
  if (!cpf) return res.status(400).json({ error: 'CPF é obrigatório.' });

  const cpfLimpo = cpf.replace(/[^\d]/g, '');
  const sql = 'SELECT id, nome, email, telefone, cpf FROM clientes WHERE cpf = ?';

  db.query(sql, [cpfLimpo], (err, results) => {
    if (err) {
      console.error('❌ Erro ao buscar cliente:', err);
      return res.status(500).json({ error: 'Erro ao buscar cliente.' });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado.' });
    }
    res.json(results[0]);
  });
});

// 📅 Agendar consulta
app.post('/api/agendamentos', autenticarToken, (req, res) => {
  const { cpf, servico, data, hora, observacoes } = req.body;
  const cpfLimpo = cpf.replace(/[^\d]/g, '');

  if (!cpfLimpo || !servico || !data || !hora) {
    return res.status(400).json({ error: 'Dados incompletos.' });
  }

  const sqlCliente = 'SELECT id, nome FROM clientes WHERE cpf = ?';
  db.query(sqlCliente, [cpfLimpo], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado.' });
    }

    const { id: cliente_id, nome } = results[0];
    const local = 'Escritório PH';
    const tipo_assunto = servico;
    const status = 'Pendente';

    const sqlAgendamento = `
      INSERT INTO agendamentos (cpf, nome, data, hora, local, tipo_assunto, observacoes, cliente_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sqlAgendamento, [cpfLimpo, nome, data, hora, local, tipo_assunto, observacoes, cliente_id, status], (err2) => {
      if (err2) {
        console.error('❌ Erro ao agendar consulta:', err2);
        return res.status(500).json({ error: 'Erro ao agendar consulta.' });
      }
      res.json({ message: 'Consulta agendada com sucesso!' });
    });
  });
});

// 📋 Listar agendamentos
app.get('/api/agendamentos', autenticarToken, (req, res) => {
  const sql = `
    SELECT id, nome AS nome_cliente, tipo_assunto AS servico, data, hora, local, status
    FROM agendamentos
    ORDER BY data ASC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Erro ao listar agendamentos:', err);
      return res.status(500).json({ error: 'Erro ao buscar agendamentos.' });
    }
    res.json(results);
  });
});

// ✏️ Editar agendamento
app.put('/api/agendamentos/:id', autenticarToken, (req, res) => {
  const { id } = req.params;
  const { servico, data, hora, observacoes, status } = req.body;

  if (!id) return res.status(400).json({ error: 'ID é obrigatório.' });

  const sql = `
    UPDATE agendamentos
    SET tipo_assunto = ?, data = ?, hora = ?, observacoes = ?, status = ?
    WHERE id = ?
  `;

  db.query(sql, [servico, data, hora, observacoes, status, id], (err, result) => {
    if (err) {
      console.error('❌ Erro ao editar agendamento:', err);
      return res.status(500).json({ error: 'Erro ao editar agendamento.' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }
    res.json({ message: 'Agendamento editado com sucesso!' });
  });
});

// 🗑️ Excluir agendamento
app.delete('/api/agendamentos/:id', autenticarToken, (req, res) => {
  const { id } = req.params;

  if (!id) return res.status(400).json({ error: 'ID é obrigatório.' });

  const sql = 'DELETE FROM agendamentos WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('❌ Erro ao excluir agendamento:', err);
      return res.status(500).json({ error: 'Erro ao excluir agendamento.' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }
    res.json({ message: 'Agendamento excluído com sucesso!' });
  });
});

// 📊 Dashboard
app.get('/api/dashboard', autenticarToken, (req, res) => {
  const sqlClientes = 'SELECT COUNT(*) AS total FROM clientes';
  const sqlHoje = 'SELECT COUNT(*) AS hoje FROM agendamentos WHERE DATE(data) = CURDATE()';
  const sqlProximo = 'SELECT MIN(hora) AS proximo FROM agendamentos WHERE DATE(data) = CURDATE() AND status != "Cancelado"';

  db.query(sqlClientes, (err1, resClientes) => {
    if (err1) return res.status(500).json({ error: 'Erro ao buscar total de clientes.' });

    db.query(sqlHoje, (err2, resHoje) => {
      if (err2) return res.status(500).json({ error: 'Erro ao buscar agendamentos de hoje.' });

      db.query(sqlProximo, (err3, resProximo) => {
        if (err3) return res.status(500).json({ error: 'Erro ao buscar próximo agendamento.' });

        res.json({
          totalClientes: resClientes[0].total,
          agendamentosHoje: resHoje[0].hoje,
          proximoAgendamento: resProximo[0].proximo || '--:--'
        });
      });
    });
  });
});

// 🚀 Inicialização
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});