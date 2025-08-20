document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = 'http://localhost:8080';

    const formAvaliacao = document.getElementById('form-avaliacao');
    const formSituacao = document.getElementById('form-situacao');
    const formCadastrarCliente = document.getElementById('form-cadastrar-cliente');
    const formCadastrarCartao = document.getElementById('form-cadastrar-cartao');
    const formBuscarCartaoRenda = document.getElementById('form-buscar-cartao-renda');
    const formBuscarClienteCpf = document.getElementById('form-buscar-cliente-cpf');
    const resultadoDiv = document.getElementById('resultado');

    const modalCadastrarCliente = new bootstrap.Modal(document.getElementById('modalCadastrarCliente'));
    const modalCadastrarCartao = new bootstrap.Modal(document.getElementById('modalCadastrarCartao'));
    const modalDetalhes = new bootstrap.Modal(document.getElementById('modalDetalhes'));
    const modalDetalhesTitle = document.getElementById('modalDetalhesTitle');
    const modalDetalhesBody = document.getElementById('modalDetalhesBody');

    function formatarMoeda(valor) {
        return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function exibirMensagemSucesso(mensagem) {
        resultadoDiv.innerHTML = `<div class="alert alert-success" role="alert">${mensagem}</div>`;
        resultadoDiv.classList.add('visible');
    }

    function exibirMensagemErro(mensagem) {
        resultadoDiv.innerHTML = `<div class="alert alert-danger" role="alert">${mensagem}</div>`;
        resultadoDiv.classList.add('visible');
    }

    function exibirLoader() {
        resultadoDiv.innerHTML = '<div class="d-flex justify-content-center"><div class="loader"></div></div>';
        resultadoDiv.classList.add('visible');
    }

    function renderResultadoAvaliacaoHTML(data, cpf) {
    const cartoesAprovados = data.cartoes || [];
    let html = `
        <div class="mb-3">
            <label for="solicitacao-endereco" class="form-label fw-bold"><i class="bi bi-geo-alt-fill"></i> Endereço para Entrega</label>
            <input type="text" class="form-control" id="solicitacao-endereco" placeholder="Ex: Rua das Flores, 123" required>
        </div>
        <hr>
        <h6><i class="bi bi-check2-circle"></i> Cartões Aprovados</h6>
    `;

    if (cartoesAprovados.length === 0) {
        html += '<div class="alert alert-warning mt-2">Nenhum cartão aprovado para os dados informados.</div>';
    } else {
        cartoesAprovados.forEach(cartao => {
            const dadosParaSolicitacao = { idCartao: cartao.id, cpf: cpf, limiteLiberado: cartao.limiteAprovado };
            html += `
                <div class="card card-resultado-cartao shadow-sm mb-3">
                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-md-6">
                                <h5 class="card-title mb-1">${cartao.cartao}</h5>
                                <p class="card-bandeira mb-0">${cartao.bandeira}</p>
                            </div>
                            <div class="col-md-3 text-md-center">
                                <span class="text-muted d-block">Limite</span>
                                <p class="card-limite">${formatarMoeda(cartao.limiteAprovado)}</p>
                            </div>
                            <div class="col-md-3 text-md-end">
                                <button class="btn btn-success btn-sm btn-solicitar-cartao" data-cartao='${JSON.stringify(dadosParaSolicitacao)}'>
                                    <i class="bi bi-send-check"></i> Solicitar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>`;
        });
    }
    return html;
}

    function renderResultadoSituacaoHTML(data) {
        const cliente = data.cliente;
        const cartoes = data.cartoes || [];
        let html = `
            <div class="card card-resultado-cliente shadow-sm mb-4">
                <div class="card-body">
                    <p class="mb-1"><strong>Nome:</strong> ${cliente.nome}</p>
                    <p class="mb-0"><strong>Idade:</strong> ${cliente.idade} anos</p>
                </div>
            </div>
            <h6><i class="bi bi-credit-card-2-back"></i> Cartões Vinculados</h6>`;
        if (cartoes.length === 0) {
            html += '<div class="alert alert-info mt-2">Este cliente não possui cartões vinculados.</div>';
        } else {
            cartoes.forEach(cartao => {
                html += `
                    <div class="card card-resultado-cartao shadow-sm mt-2">
                        <div class="card-body d-flex justify-content-between align-items-center py-2">
                            <div>
                                <h6 class="card-title mb-1">${cartao.nome}</h6>
                                <p class="card-bandeira mb-0 small">${cartao.bandeira}</p>
                            </div>
                            <div>
                                <span class="text-muted small">Limite</span>
                                <p class="card-limite mb-0">${cartao.limiteLiberado !== null ? formatarMoeda(cartao.limiteLiberado) : '-'}</p>
                            </div>
                        </div>
                    </div>`;
            });
        }
        return html;
    }

    function exibirResultadoBuscaCartoes(cartoes) {
        resultadoDiv.innerHTML = '';
        let html = '<h4><i class="bi bi-search"></i> Cartões Compatíveis</h4>';

        if (!cartoes || cartoes.length === 0) {
            html += '<div class="alert alert-warning">Nenhum cartão encontrado para a renda informada.</div>';
        } else {
            html += '<div class="list-group">';
            cartoes.forEach(cartao => {
                html += `
                    <a href="#" class="list-group-item list-group-item-action resultado-item-cartao"
                       data-cartao='${JSON.stringify(cartao)}'>
                        <div class="d-flex w-100 justify-content-between">
                            <h5 class="mb-1">${cartao.nome} (${cartao.bandeira})</h5>
                            <small class="text-muted"><i class="bi bi-eye"></i> Ver detalhes</small>
                        </div>
                        <p class="mb-1">Renda mínima: ${formatarMoeda(cartao.renda)}</p>
                    </a>`;
            });
            html += '</div>';
        }
        resultadoDiv.innerHTML = html;
        resultadoDiv.classList.add('visible');
    }

    function exibirResultadoBuscaCliente(cliente) {
        resultadoDiv.innerHTML = '';
        let html = `<h4><i class="bi bi-person-bounding-box"></i> Resultado da Busca</h4>`;

        if (!cliente) {
            html += `<div class="alert alert-warning">Cliente não encontrado na base de dados.</div>`;
        } else {
            html += `
                <div class="list-group">
                    <a href="#" class="list-group-item list-group-item-action resultado-item-cliente" 
                       data-cliente='${JSON.stringify(cliente)}'>
                        <div class="d-flex w-100 justify-content-between">
                            <h5 class="mb-1">${cliente.nome}</h5>
                            <small class="text-muted"><i class="bi bi-eye"></i> Ver detalhes</small>
                        </div>
                        <p class="mb-1">CPF: ${cliente.cpf}</p>
                    </a>
                </div>`;
        }
        resultadoDiv.innerHTML = html;
        resultadoDiv.classList.add('visible');
    }

    formAvaliacao.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cpf = document.getElementById('avaliacao-cpf').value.trim();
        const renda = document.getElementById('avaliacao-renda').value.trim();

        modalDetalhesTitle.textContent = 'Avaliando Crédito...';
        modalDetalhesBody.innerHTML = '<div class="d-flex justify-content-center"><div class="loader"></div></div>';
        modalDetalhes.show();

        try {
            const response = await fetch(`${API_BASE_URL}/avaliacoes-credito`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cpf, renda })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Erro na avaliação: ${response.status}`);
            }

            modalDetalhesTitle.textContent = `Resultado da Avaliação para o CPF: ${cpf}`;
            modalDetalhesBody.innerHTML = renderResultadoAvaliacaoHTML(data, cpf);

        } catch (error) {
            modalDetalhesTitle.textContent = 'Erro na Avaliação';
            modalDetalhesBody.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
        }
    });

    formSituacao.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cpf = document.getElementById('situacao-cpf').value.trim();

        modalDetalhesTitle.textContent = 'Consultando Situação...';
        modalDetalhesBody.innerHTML = '<div class="d-flex justify-content-center"><div class="loader"></div></div>';
        modalDetalhes.show();

        try {
            const response = await fetch(`${API_BASE_URL}/avaliacoes-credito/situacao-cliente?cpf=${cpf}`);
            if (!response.ok) {
                if(response.status === 404){ 
                    throw new Error('Situação não encontrada para o CPF informado.'); 
                }
                throw new Error(`Erro ao consultar situação: ${response.statusText}`);
            }

            const data = await response.json();
            if (!data.cliente) {
                throw new Error('Cliente não encontrado para o CPF informado.');
            }

            modalDetalhesTitle.textContent = `Situação de ${data.cliente.nome}`;
            modalDetalhesBody.innerHTML = renderResultadoSituacaoHTML(data);

        } catch (error) {
            modalDetalhesTitle.textContent = 'Erro na Consulta';
            modalDetalhesBody.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
        }
    });

    formCadastrarCliente.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nome = document.getElementById('cliente-nome').value.trim();
        const cpf = document.getElementById('cliente-cpf').value.trim();
        const idade = document.getElementById('cliente-idade').value.trim();

        exibirLoader();
        try {
            const response = await fetch(`${API_BASE_URL}/clientes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, cpf, idade })
            });

            if (response.status !== 201) {
                throw new Error(`Erro ao cadastrar cliente: ${response.statusText}`);
            }

            modalCadastrarCliente.hide();
            exibirMensagemSucesso('Cliente cadastrado com sucesso!');
        } catch (error) {
            exibirMensagemErro(error.message);
        }
    });

    formCadastrarCartao.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nome = document.getElementById('cartao-nome').value.trim();
        const bandeiraUI = document.getElementById('cartao-bandeira').value.trim();
        const bandeiraCartao = (bandeiraUI || '').toUpperCase();
        const renda = Number(document.getElementById('cartao-renda').value);
        const limiteBasico = Number(document.getElementById('cartao-limite').value);

        exibirLoader();
        try {
            const response = await fetch(`${API_BASE_URL}/cartoes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, bandeiraCartao, renda, limiteBasico })
            });

            if (response.status !== 201) {
                const msg = await response.text().catch(() => '');
                throw new Error(`Erro ao cadastrar cartão: ${response.statusText} ${msg}.trim()`);
            }

            modalCadastrarCartao.hide();
            exibirMensagemSucesso('Cartão cadastrado com sucesso no sistema!');
        } catch (error) {
            exibirMensagemErro(error.message);
        }
    });

    formBuscarCartaoRenda.addEventListener('submit', async (e) => {
        e.preventDefault();
        const renda = document.getElementById('busca-renda').value.trim();
        exibirLoader();

        try {
            const response = await fetch(`${API_BASE_URL}/cartoes?renda=${renda}`);
            if(!response.ok){ throw new Error(`Erro ao buscar cartões: ${response.statusText}`); }
            const data = await response.json();
            exibirResultadoBuscaCartoes(data);
        } catch (error) {
            exibirMensagemErro(error.message);
        }
    });

    formBuscarClienteCpf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cpf = document.getElementById('busca-cliente-cpf').value.trim();
        exibirLoader();

        try {
            const response = await fetch(`${API_BASE_URL}/clientes?cpf=${cpf}`);
            if (!response.ok) {
                if(response.status === 404){ throw new Error('Cliente não encontrado para o CPF informado.'); }
                throw new Error(`Erro ao buscar cliente: ${response.statusText}`);
            }
            const data = await response.json();
            exibirResultadoBuscaCliente(data);
        } catch (error) {
            exibirMensagemErro(error.message);
        }
    });

    resultadoDiv.addEventListener('click', async (e) => {
        const detalheClienteButton = e.target.closest('.resultado-item-cliente');
        const detalheCartaoButton = e.target.closest('.resultado-item-cartao');

        if (detalheClienteButton) {
            e.preventDefault();
            const cliente = JSON.parse(detalheClienteButton.dataset.cliente);
            modalDetalhesTitle.textContent = `Detalhes de ${cliente.nome}`;
            modalDetalhesBody.innerHTML = `<p><strong>CPF:</strong> ${cliente.cpf}</p><p><strong>Idade:</strong> ${cliente.idade} anos</p>`;
            modalDetalhes.show();
        } 
        else if (detalheCartaoButton) {
            e.preventDefault();
            const cartao = JSON.parse(detalheCartaoButton.dataset.cartao);
            modalDetalhesTitle.textContent = `Detalhes do Cartão ${cartao.nome}`;
            modalDetalhesBody.innerHTML = `
                <p><strong>Bandeira:</strong> ${cartao.bandeira}</p>
                <p><strong>Renda Mínima Exigida:</strong> ${formatarMoeda(cartao.renda)}</p>
                <p class="mb-0"><strong>Limite Básico Oferecido:</strong> ${formatarMoeda(cartao.limiteBasico)}</p>
            `;
            modalDetalhes.show();
        }
    });

    modalDetalhesBody.addEventListener('click', async (e) => {
        const solicitarButton = e.target.closest('.btn-solicitar-cartao');
        if(solicitarButton){
            const enderecoInput = document.getElementById('solicitacao-endereco');
            const endereco = enderecoInput.value.trim();

            if (!endereco) {
                enderecoInput.classList.add('is-invalid');
                alert('Por favor, preencha o endereço para entrega.');
                return;
            }
            enderecoInput.classList.remove('is-invalid');

            const dadosBase = JSON.parse(solicitarButton.dataset.cartao);
            const dadosParaSolicitacao = {
                ...dadosBase,
                endereco: endereco
            };
            
            solicitarButton.disabled = true;
            solicitarButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Enviando...';

            try {
                const response = await fetch(`${API_BASE_URL}/avaliacoes-credito/solicitacoes-cartao`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dadosParaSolicitacao)
                });

                if(!response.ok){ throw new Error(`Erro na solicitação: ${response.statusText}`); }

                const data = await response.json();
                modalDetalhesTitle.textContent = 'Solicitação Realizada!';
                modalDetalhesBody.innerHTML = `<div class="alert alert-success">Solicitação enviada com sucesso! <br> Protocolo: <strong>${data.protocolo}</strong></div>`;

            } catch (error) {
                modalDetalhesTitle.textContent = 'Erro na Solicitação';
                modalDetalhesBody.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
                solicitarButton.disabled = false;
                solicitarButton.innerHTML = '<i class="bi bi-send-check"></i> Solicitar';
            }
        }
    });
});