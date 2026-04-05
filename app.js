// --- State Management ---
let state = loadData();
let selectedProduct = null;

// --- DOM Elements ---
const productContainer = document.getElementById('productContainer');
const customizeModal = document.getElementById('customizeModal');
const closeModals = document.querySelectorAll('.close-modal');
const themeToggle = document.getElementById('themeToggle');

// Customization UI Elements
const custImg = document.getElementById('custImg');
const custName = document.getElementById('custName');
const custBasePrice = document.getElementById('custBasePrice');
const totalPriceCalc = document.getElementById('totalPriceCalc');
const dynamicOptionsContainer = document.getElementById('dynamicOptionsContainer');
const customNotes = document.getElementById('customNotes');
const whatsappOrderBtn = document.getElementById('whatsappOrderBtn');

// --- Functions ---

// 1. Render Products
function renderProducts() {
    productContainer.innerHTML = '';
    state.products.forEach(prod => {
        const div = document.createElement('div');
        div.className = 'product-card';
        div.innerHTML = `
            <div class="product-image-wrap">
                <img src="${prod.image}" alt="${prod.name}">
            </div>
            <div class="product-info">
                <h3>${prod.name}</h3>
                <p class="product-price">₹${prod.basePrice}</p>
                <button class="customize-btn" onclick="openCustomization(${prod.id})">Customize & Order</button>
            </div>
        `;
        productContainer.appendChild(div);
    });
}

// 2. Open Customization Modal
window.openCustomization = (id) => {
    selectedProduct = state.products.find(p => p.id === id);
    if(!selectedProduct) return;

    custImg.src = selectedProduct.image;
    custName.innerText = selectedProduct.name;
    custBasePrice.innerText = `Base Price: ₹${selectedProduct.basePrice}`;
    
    // Render this product's specific options
    renderOptions(selectedProduct.options || []);

    // Reset options
    const selects = document.querySelectorAll('.dynamic-select');
    selects.forEach(s => {
        if (s.options.length > 0) s.selectedIndex = 0;
    });
    customNotes.value = "";
    
    updateTotalPrice();
    customizeModal.classList.remove('hidden');
};

// 3. Calculate Dynamic Price
window.updateTotalPrice = () => {
    if(!selectedProduct) return;
    const base = selectedProduct.basePrice;
    
    let extra = 0;
    const selects = document.querySelectorAll('.dynamic-select');
    selects.forEach(s => {
        extra += parseInt(s.value) || 0;
    });

    const total = base + extra;
    totalPriceCalc.innerText = `₹${total}`;
    return total;
};

// 4. Close Modals
closeModals.forEach(btn => {
    btn.addEventListener('click', () => {
        customizeModal.classList.add('hidden');
    });
});

window.addEventListener('click', (e) => {
    if(e.target === customizeModal) customizeModal.classList.add('hidden');
});

// 5. Place Order (WhatsApp)
whatsappOrderBtn.addEventListener('click', () => {
    if(!selectedProduct) return;
    
    let optionsText = "";
    const selects = document.querySelectorAll('.dynamic-select');
    selects.forEach(s => {
        const groupTitle = s.previousElementSibling.innerText;
        const choiceText = s.options[s.selectedIndex]?.getAttribute('data-name') || 'None';
        optionsText += `*${groupTitle}:* ${choiceText}\n`;
    });

    const notes = customNotes.value ? customNotes.value : "None";
    const total = updateTotalPrice();

    const message = `Hello Chithu Artworks! 🎨\n\nI would like to place an order:\n\n*Product:* ${selectedProduct.name}\n${optionsText}*Custom Notes:* ${notes}\n\n*Estimated Total:* ₹${total}\n\nPlease confirm!`;
    
    const encodedMsg = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/918848241519?text=${encodedMsg}`;
    
    window.open(whatsappUrl, '_blank');
});

// 6. Theme Toggle (Dark Mode)
themeToggle.addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme');
    if(currentTheme === 'dark') {
        document.body.removeAttribute('data-theme');
        themeToggle.innerText = '🌓';
    } else {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerText = '☀️';
    }
});

// 7. Render Custom Options
function renderOptions(options) {
    dynamicOptionsContainer.innerHTML = '';
    options.forEach(optGroup => {
        const div = document.createElement('div');
        div.className = 'options-group';
        div.style.marginBottom = '1rem';
        
        let selectHtml = `<select id="${optGroup.id}" class="dynamic-select" onchange="updateTotalPrice()">`;
        optGroup.choices.forEach(choice => {
            selectHtml += `<option value="${choice.price}" data-name="${choice.name}">${choice.name} ${choice.price > 0 ? '(+₹' + choice.price + ')' : ''}</option>`;
        });
        selectHtml += `</select>`;
        
        div.innerHTML = `
            <label style="display:block; margin-bottom:0.5rem; font-weight:500; font-size:0.9rem; color:var(--text-secondary);">${optGroup.title}</label>
            ${selectHtml}
        `;
        dynamicOptionsContainer.appendChild(div);
    });
}

// 8. Listen for local storage changes (from Admin Dashboard)
window.addEventListener('storage', (e) => {
    if (e.key === 'chithu_products') {
        state = loadData();
        renderProducts();
    }
});

// 9. Hidden Admin Access (Ctrl + Q)
window.addEventListener('keydown', (e) => {
    if(e.ctrlKey && e.key.toLowerCase() === 'q') {
        e.preventDefault();
        window.location.href = 'admin.html';
    }
});

// Init
renderProducts();
