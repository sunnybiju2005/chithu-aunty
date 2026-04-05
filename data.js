const defaultOptions = [
    {
        id: "opt_size",
        title: "Size",
        choices: [
            { id: "c_s1", name: "Standard (No extra cost)", price: 0 },
            { id: "c_s2", name: "Large", price: 500 },
            { id: "c_s3", name: "Extra Large", price: 1000 }
        ]
    },
    {
        id: "opt_frame",
        title: "Frame Option",
        choices: [
            { id: "c_f1", name: "Unframed (No extra cost)", price: 0 },
            { id: "c_f2", name: "Basic Frame", price: 300 },
            { id: "c_f3", name: "Premium Wood Frame", price: 800 }
        ]
    }
];

const defaultProducts = [
    {
        id: 1,
        name: "Abstract Earth Tones Canvas",
        basePrice: 5000,
        image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        options: JSON.parse(JSON.stringify(defaultOptions))
    },
    {
        id: 2,
        name: "Minimalist Desert Horizon",
        basePrice: 3500,
        image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        options: JSON.parse(JSON.stringify(defaultOptions))
    },
    {
        id: 3,
        name: "Textured Clay Relief",
        basePrice: 6500,
        image: "https://images.unsplash.com/photo-1544445582-72efbdf00cfb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        options: JSON.parse(JSON.stringify(defaultOptions))
    },
    {
        id: 4,
        name: "Serene Watercolors",
        basePrice: 2800,
        image: "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        options: JSON.parse(JSON.stringify(defaultOptions))
    }
];

function loadData() {
    const products = JSON.parse(localStorage.getItem('chithu_products'));
    let resultProducts = products || defaultProducts;

    // Migration: ensure every product has an options array
    resultProducts.forEach(prod => {
        if (!prod.options) {
            prod.options = JSON.parse(JSON.stringify(defaultOptions));
        }
    });

    return {
        products: resultProducts
    };
}

function saveData(products) {
    localStorage.setItem('chithu_products', JSON.stringify(products));
}
