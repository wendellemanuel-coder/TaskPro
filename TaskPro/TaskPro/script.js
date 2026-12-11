// TASKPRO - SISTEMA ESCOLAR
// Os dados ficam salvos no navegador atual (LocalStorage).

let alunos = JSON.parse(localStorage.getItem("tp_alunos")) || [];
let professores = JSON.parse(localStorage.getItem("tp_professores")) || [];
let disciplinas = JSON.parse(localStorage.getItem("tp_disciplinas")) || [];
let notas = JSON.parse(localStorage.getItem("tp_notas")) || [];
let tarefas = JSON.parse(localStorage.getItem("tp_tarefas")) || [];

function salvarDados() {
    localStorage.setItem("tp_alunos", JSON.stringify(alunos));
    localStorage.setItem("tp_professores", JSON.stringify(professores));
    localStorage.setItem("tp_disciplinas", JSON.stringify(disciplinas));
    localStorage.setItem("tp_notas", JSON.stringify(notas));
    localStorage.setItem("tp_tarefas", JSON.stringify(tarefas));
}

function novoId() {
    return Date.now() + Math.random().toString(16).slice(2);
}

function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[caractere]);
}

// NAVEGAÇÃO
function abrirPagina(pagina) {
    document.querySelectorAll(".pagina").forEach(secao => secao.classList.remove("ativa"));
    document.querySelectorAll(".menu").forEach(botao => botao.classList.remove("ativo"));

    document.getElementById(pagina).classList.add("ativa");
    document.querySelector(`[data-page="${pagina}"]`).classList.add("ativo");

    const titulos = {
        dashboard: "Dashboard", alunos: "Gerenciamento de alunos",
        professores: "Professores", disciplinas: "Disciplinas",
        notas: "Notas e boletim", tarefas: "Atividades escolares"
    };
    document.getElementById("titulo").textContent = titulos[pagina];
}

document.querySelectorAll(".menu").forEach(botao => {
    botao.addEventListener("click", () => abrirPagina(botao.dataset.page));
});

// DASHBOARD
function atualizarDashboard() {
    document.getElementById("totalAlunos").textContent = alunos.length;
    document.getElementById("totalProfessores").textContent = professores.length;
    document.getElementById("totalDisciplinas").textContent = disciplinas.length;
    document.getElementById("totalTarefas").textContent = tarefas.filter(t => !t.concluida).length;
}

// ALUNOS
document.getElementById("formAluno").addEventListener("submit", e => {
    e.preventDefault();
    alunos.push({
        id: novoId(),
        nome: document.getElementById("nomeAluno").value.trim(),
        turma: document.getElementById("turmaAluno").value.trim(),
        email: document.getElementById("emailAluno").value.trim()
    });
    salvarDados();
    renderizarTudo();
    e.target.reset();
    alert("Aluno cadastrado com sucesso!");
});

function renderizarAlunos() {
    document.getElementById("listaAlunos").innerHTML = alunos.map(aluno => `
        <tr>
            <td>${escapar(aluno.nome)}</td>
            <td>${escapar(aluno.turma)}</td>
            <td>${escapar(aluno.email)}</td>
            <td><button class="acao" data-tipo="aluno" data-id="${aluno.id}">Excluir</button></td>
        </tr>
    `).join("");

    const busca = document.getElementById("buscarAluno");
    const termo = busca.value.toLowerCase();
    document.querySelectorAll("#listaAlunos tr").forEach(linha => {
        linha.style.display = linha.textContent.toLowerCase().includes(termo) ? "" : "none";
    });
}
document.getElementById("buscarAluno").addEventListener("input", renderizarAlunos);

// PROFESSORES
document.getElementById("formProfessor").addEventListener("submit", e => {
    e.preventDefault();
    professores.push({
        id: novoId(),
        nome: document.getElementById("nomeProfessor").value.trim(),
        materia: document.getElementById("materiaProfessor").value.trim(),
        email: document.getElementById("emailProfessor").value.trim()
    });
    salvarDados();
    renderizarTudo();
    e.target.reset();
    alert("Professor cadastrado com sucesso!");
});

function renderizarProfessores() {
    document.getElementById("listaProfessores").innerHTML = professores.map(professor => `
        <tr>
            <td>${escapar(professor.nome)}</td>
            <td>${escapar(professor.materia)}</td>
            <td>${escapar(professor.email)}</td>
            <td><button class="acao" data-tipo="professor" data-id="${professor.id}">Excluir</button></td>
        </tr>
    `).join("");
}

// DISCIPLINAS
document.getElementById("formDisciplina").addEventListener("submit", e => {
    e.preventDefault();
    disciplinas.push({
        id: novoId(),
        nome: document.getElementById("nomeDisciplina").value.trim(),
        carga: document.getElementById("cargaDisciplina").value
    });
    salvarDados();
    renderizarTudo();
    e.target.reset();
    alert("Disciplina adicionada!");
});

function renderizarDisciplinas() {
    document.getElementById("listaDisciplinas").innerHTML = disciplinas.map(disciplina => `
        <div class="item">
            <div><strong>${escapar(disciplina.nome)}</strong><small>${escapar(disciplina.carga)} horas de carga horária</small></div>
            <button class="acao" data-tipo="disciplina" data-id="${disciplina.id}">Excluir</button>
        </div>
    `).join("");

    document.getElementById("disciplinaNota").innerHTML =
        '<option value="">Selecione a disciplina</option>' +
        disciplinas.map(d => `<option value="${d.id}">${escapar(d.nome)}</option>`).join("");
}

// NOTAS
document.getElementById("formNota").addEventListener("submit", e => {
    e.preventDefault();
    const alunoId = document.getElementById("alunoNota").value;
    const disciplinaId = document.getElementById("disciplinaNota").value;
    const valor = Number(document.getElementById("valorNota").value);

    if (!alunos.some(a => a.id === alunoId) || !disciplinas.some(d => d.id === disciplinaId)) {
        alert("Selecione um aluno e uma disciplina válidos.");
        return;
    }
    if (!Number.isFinite(valor) || valor < 0 || valor > 10) {
        alert("A nota deve estar entre 0 e 10.");
        return;
    }

    notas.push({ id: novoId(), alunoId, disciplinaId, valor });
    salvarDados();
    renderizarTudo();
    e.target.reset();
    alert("Nota lançada com sucesso!");
});

function renderizarNotas() {
    document.getElementById("alunoNota").innerHTML =
        '<option value="">Selecione o aluno</option>' +
        alunos.map(a => `<option value="${a.id}">${escapar(a.nome)}</option>`).join("");

    document.getElementById("listaNotas").innerHTML = notas.map(nota => {
        const aluno = alunos.find(a => a.id === nota.alunoId);
        const disciplina = disciplinas.find(d => d.id === nota.disciplinaId);
        if (!aluno || !disciplina) return "";
        const situacao = nota.valor >= 7 ? "Aprovado" : "Em recuperação";
        return `
            <tr>
                <td>${escapar(aluno.nome)}</td>
                <td>${escapar(disciplina.nome)}</td>
                <td>${nota.valor.toFixed(1)}</td>
                <td><span class="status">${situacao}</span></td>
                <td><button class="acao" data-tipo="nota" data-id="${nota.id}">Excluir</button></td>
            </tr>
        `;
    }).join("");
}

// TAREFAS
document.getElementById("formTarefa").addEventListener("submit", e => {
    e.preventDefault();
    tarefas.push({
        id: novoId(),
        nome: document.getElementById("nomeTarefa").value.trim(),
        data: document.getElementById("dataTarefa").value,
        descricao: document.getElementById("descricaoTarefa").value.trim(),
        concluida: false
    });
    salvarDados();
    renderizarTudo();
    e.target.reset();
    alert("Atividade adicionada!");
});

function renderizarTarefas() {
    document.getElementById("listaTarefas").innerHTML = tarefas.map(tarefa => `
        <div class="item">
            <div>
                <strong class="${tarefa.concluida ? "concluida" : ""}">${escapar(tarefa.nome)}</strong>
                <small>Prazo: ${escapar(tarefa.data)}</small>
                <small>${escapar(tarefa.descricao || "Sem descrição")}</small>
                <small>${tarefa.concluida ? "Concluída" : "Pendente"}</small>
            </div>
            <div>
                <button class="status" data-tipo="concluir" data-id="${tarefa.id}">${tarefa.concluida ? "Reabrir" : "Concluir"}</button>
                <button class="acao" data-tipo="tarefa" data-id="${tarefa.id}">Excluir</button>
            </div>
        </div>
    `).join("");
}

// EXCLUSÃO E CONCLUSÃO
document.addEventListener("click", e => {
    const botao = e.target.closest("button[data-tipo]");
    if (!botao) return;

    const { tipo, id } = botao.dataset;

    if (tipo === "concluir") {
        const tarefa = tarefas.find(t => t.id === id);
        if (tarefa) tarefa.concluida = !tarefa.concluida;
    } else {
        if (!confirm("Tem certeza que deseja excluir este registro?")) return;
        const colecoes = {
            aluno: alunos, professor: professores, disciplina: disciplinas,
            nota: notas, tarefa: tarefas
        };
        const colecao = colecoes[tipo];
        if (colecao) {
            const indice = colecao.findIndex(item => item.id === id);
            if (indice !== -1) colecao.splice(indice, 1);
        }
    }

    salvarDados();
    renderizarTudo();
});

// ATUALIZA TODAS AS TELAS
function renderizarTudo() {
    atualizarDashboard();
    renderizarAlunos();
    renderizarProfessores();
    renderizarDisciplinas();
    renderizarNotas();
    renderizarTarefas();
}

renderizarTudo();
