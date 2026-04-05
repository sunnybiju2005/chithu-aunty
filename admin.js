// Initialize Data
let state = loadData();
let currentEditingOptions = []; // Local temporary state for current product's options

// Auth Elements
const loginView = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');
const adminPassword = document.getElementById('adminPassword');
const adminLoginBtn = document.getElementById('adminLoginBtn');
const adminError = document.getElementById('adminError');
const logoutBtn = document.getElementById('logoutBtn');

// Dashboard Elements
const adminProductTable = document.getElementById('adminProductTable');

// Modals
const prodModal = document.getElementById('prodModal');
const choiceModal = document.getElementById('choiceModal');

// Modal Elements - Product
const prodModalTitle = document.getElementById('prodModalTitle');
const prodEditId = document.getElementById('prodEditId');
const prodName = document.getElementById('prodName');
const prodPrice = document.getElementById('prodPrice');
const prodImg = document.getElementById('prodImg');
const modalOptionsContainer = document.getElementById('modalOptionsContainer');

// Modal Elements - Choice
const choiceModalTitle = document.getElementById('choiceModalTitle');
const choiceGroupId = document.getElementById('choiceGroupId');
const choiceEditId = document.getElementById('choiceEditId');
const choiceName = document.getElementById('choiceName');
const choicePrice = document.getElementById('choicePrice');

// Auth Flow
adminLoginBtn.addEventListener('click', () => {
    if(adminPassword.value === '1234') {
        loginView.style.display = 'none';
        dashboardView.style.display = 'block';
        localStorage.setItem('admin_session', 'true');
        renderDashboard();
    } else {
        adminError.innerText = "Incorrect PIN";
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('admin_session');
    loginView.style.display = 'flex';
    dashboardView.style.display = 'none';
    adminPassword.value = '';
});

if(localStorage.getItem('admin_session') === 'true') {
    loginView.style.display = 'none';
    dashboardView.style.display = 'block';
    renderDashboard();
}

// Global Core
function renderDashboard() {
    renderProductsList();
}

function saveAndRender() {
    saveData(state.products);
    renderDashboard();
}

// ------ PRODUCT LOGIC ------

function renderProductsList() {
    adminProductTable.innerHTML = '';
    state.products.forEach(prod => {
        const div = document.createElement('div');
        div.className = 'admin-table-item';
        div.innerHTML = `
            <div style="display:flex; align-items:center; gap:1rem;">
                <img src="${prod.image}" style="width:40px; height:40px; object-fit:cover; border-radius:4px;">
                <span><strong>${prod.name}</strong> - ₹${prod.basePrice}</span>
            </div>
            <div>
                <button class="edit-btn" onclick="openProductModal(${prod.id})">Edit</button>
                <button class="remove-btn" onclick="removeProduct(${prod.id})">Remove</button>
            </div>
        `;
        adminProductTable.appendChild(div);
    });
}

document.getElementById('openAddProdBtn').addEventListener('click', () => openProductModal());
document.getElementById('closeProdModal').addEventListener('click', () => prodModal.classList.add('hidden'));

window.openProductModal = (id = null) => {
    if (id) {
        const prod = state.products.find(p => p.id === id);
        prodModalTitle.innerText = "Edit Product";
        prodEditId.value = prod.id;
        prodName.value = prod.name;
        prodPrice.value = prod.basePrice;
        prodImg.value = prod.image;
        currentEditingOptions = JSON.parse(JSON.stringify(prod.options || []));
    } else {
        prodModalTitle.innerText = "Add Product";
        prodEditId.value = "";
        prodName.value = "";
        prodPrice.value = "";
        prodImg.value = "";
        currentEditingOptions = [];
    }
    renderModalOptions();
    prodModal.classList.remove('hidden');
};

function renderModalOptions() {
    modalOptionsContainer.innerHTML = '';
    currentEditingOptions.forEach(optGroup => {
        const div = document.createElement('div');
        div.className = 'admin-section-card';
        div.style.padding = '1rem';
        div.style.marginBottom = '1rem';
        div.style.background = 'var(--bg-secondary)';

        let choicesHtml = '';
        optGroup.choices.forEach(choice => {
            choicesHtml += `
                <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem; font-size:0.9rem;">
                    <span>${choice.name} (+₹${choice.price})</span>
                    <div>
                        <button class="edit-btn" style="padding:2px 6px; font-size:0.7rem;" onclick="openChoiceModal('${optGroup.id}', '${choice.id}')">Edit</button>
                        <button class="remove-btn" style="padding:2px 6px; font-size:0.7rem;" onclick="removeChoice('${optGroup.id}', '${choice.id}')">X</button>
                    </div>
                </div>
            `;
        });

        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem;">
                <strong style="font-size:0.9rem;">${optGroup.title}</strong>
                <button class="remove-btn" style="padding:2px 8px; font-size:0.7rem;" onclick="removeOptionGroup('${optGroup.id}')">Delete Group</button>
            </div>
            ${choicesHtml}
            <div style="display:flex; gap:0.5rem; margin-top:0.8rem;">
                <input type="text" id="newCName_${optGroup.id}" placeholder="Sub-Option" style="flex:1; padding:0.4rem; font-size:0.8rem; border-radius:4px; border:1px solid var(--border-color);">
                <input type="number" id="newCPrice_${optGroup.id}" placeholder="₹+" style="width:60px; padding:0.4rem; font-size:0.8rem; border-radius:4px; border:1px solid var(--border-color);">
                <button class="primary-btn" style="padding:0 0.8rem; font-size:0.7rem;" onclick="addChoice('${optGroup.id}')">+</button>
            </div>
        `;
        modalOptionsContainer.appendChild(div);
    });
}

document.getElementById('addOptionGroupBtnInModal').addEventListener('click', () => {
    const title = prompt("Enter Option Group Name (e.g. Size, Frame, Color):");
    if (title) {
        currentEditingOptions.push({
            id: 'opt_' + Date.now(),
            title: title,
            choices: []
        });
        renderModalOptions();
    }
});

window.removeOptionGroup = (groupId) => {
    currentEditingOptions = currentEditingOptions.filter(g => g.id !== groupId);
    renderModalOptions();
};

window.addChoice = (groupId) => {
    const nameInput = document.getElementById(`newCName_${groupId}`);
    const priceInput = document.getElementById(`newCPrice_${groupId}`);
    const name = nameInput.value;
    const price = parseInt(priceInput.value) || 0;
    
    if(!name) return alert("Enter sub-option name");

    const group = currentEditingOptions.find(g => g.id === groupId);
    group.choices.push({ id: 'c_' + Date.now(), name, price });
    renderModalOptions();
};

window.removeChoice = (groupId, choiceId) => {
    const group = currentEditingOptions.find(g => g.id === groupId);
    group.choices = group.choices.filter(c => c.id !== choiceId);
    renderModalOptions();
};

window.openChoiceModal = (groupId, choiceId) => {
    const group = currentEditingOptions.find(g => g.id === groupId);
    const choice = group.choices.find(c => c.id === choiceId);
    
    choiceGroupId.value = groupId;
    choiceEditId.value = choiceId;
    choiceName.value = choice.name;
    choicePrice.value = choice.price;
    
    choiceModal.classList.remove('hidden');
};

document.getElementById('closeChoiceModal').addEventListener('click', () => choiceModal.classList.add('hidden'));

document.getElementById('saveChoiceBtn').addEventListener('click', () => {
    const groupId = choiceGroupId.value;
    const choiceId = choiceEditId.value;
    const name = choiceName.value;
    const price = parseInt(choicePrice.value) || 0;
    
    if (!name) return alert("Enter sub-option name");

    const group = currentEditingOptions.find(g => g.id === groupId);
    const choice = group.choices.find(c => c.id === choiceId);
    
    choice.name = name;
    choice.price = price;
    
    choiceModal.classList.add('hidden');
    renderModalOptions();
});

document.getElementById('saveProdBtn').addEventListener('click', () => {
    const id = prodEditId.value ? parseInt(prodEditId.value) : Date.now();
    const name = prodName.value;
    const price = parseInt(prodPrice.value);
    const img = prodImg.value;

    if (!name || isNaN(price) || !img) {
        return alert("Please fill all fields.");
    }

    const prodData = { id, name, basePrice: price, image: img, options: currentEditingOptions };

    if (prodEditId.value) {
        const index = state.products.findIndex(p => p.id === id);
        if (index > -1) {
            state.products[index] = prodData;
        }
    } else {
        state.products.push(prodData);
    }

    prodModal.classList.add('hidden');
    saveAndRender();
});

window.removeProduct = (id) => {
    if(confirm("Are you sure you want to delete this product?")) {
        state.products = state.products.filter(p => p.id !== id);
        saveAndRender();
    }
};
