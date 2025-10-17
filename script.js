// URL da API - ajuste se seu servidor roda em outro host/porta
const apiUrl = window.API_URL || 'http://localhost:3000/items';

document.addEventListener('DOMContentLoaded', () => {
    const itemForm = document.getElementById('item-form');
    const itemIdInput = document.getElementById('item-id');
    const itemNameInput = document.getElementById('item-name');
    const btnSave = document.getElementById('btn-save');
    const btnCancel = document.getElementById('btn-cancel');
    const itemList = document.getElementById('item-list');

    // Load items on start
    loadItems();

    itemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = itemNameInput.value.trim();
        if (!name) return alert('Informe o nome do item.');

        const id = itemIdInput.value;
        try {
            if (id) {
                // Update
                const res = await fetch(`${apiUrl}/${id}`, {
                    method: 'PUT',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify({ name })
                });
                if (!res.ok) throw new Error('Erro ao atualizar item');
                resetForm();
                await loadItems();
            } else {
                // Create
                const res = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify({ name })
                });
                if (!res.ok) throw new Error('Erro ao adicionar item');
                resetForm();
                await loadItems();
            }
        } catch (err) {
            console.error(err);
            alert('Ocorreu um erro: ' + err.message);
        }
    });

    btnCancel.addEventListener('click', (e) => {
        e.preventDefault();
        resetForm();
    });

    async function loadItems() {
        itemList.innerHTML = '<li>Carregando...</li>';
        try {
            const res = await fetch(apiUrl);
            if (!res.ok) throw new Error('Falha ao carregar itens');
            const items = await res.json();
            renderItems(items);
        } catch (err) {
            console.error(err);
            itemList.innerHTML = '<li>Não foi possível carregar a lista.</li>';
        }
    }

    function renderItems(items) {
        if (!Array.isArray(items) || items.length === 0) {
            itemList.innerHTML = '<li>Nenhum item encontrado.</li>';
            return;
        }
        itemList.innerHTML = '';
        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'item';
            li.dataset.id = item.id || item._id || item.id;

            const span = document.createElement('span');
            span.textContent = item.name || item.nome || '';

            const btnEdit = document.createElement('button');
            btnEdit.textContent = 'Editar';
            btnEdit.className = 'btn-edit';
            btnEdit.addEventListener('click', () => startEdit(item));

            const btnDelete = document.createElement('button');
            btnDelete.textContent = 'Excluir';
            btnDelete.className = 'btn-delete';
            btnDelete.addEventListener('click', () => deleteItem(item));

            li.appendChild(span);
            li.appendChild(btnEdit);
            li.appendChild(btnDelete);
            itemList.appendChild(li);
        });
    }

    function startEdit(item) {
        const id = item.id || item._id;
        itemIdInput.value = id;
        itemNameInput.value = item.name || item.nome || '';
        btnSave.textContent = 'Salvar alterações';
        btnCancel.classList.remove('hidden');
        itemNameInput.focus();
    }

    async function deleteItem(item) {
        const ok = confirm('Confirma exclusão deste item?');
        if (!ok) return;
        const id = item.id || item._id;
        try {
            const res = await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Erro ao excluir');
            await loadItems();
        } catch (err) {
            console.error(err);
            alert('Não foi possível excluir o item: ' + err.message);
        }
    }

    function resetForm() {
        itemIdInput.value = '';
        itemNameInput.value = '';
        btnSave.textContent = 'Adicionar Item';
        btnCancel.classList.add('hidden');
    }
});
