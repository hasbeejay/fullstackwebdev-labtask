"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEMO_ORDER = exports.DEMO_USER = exports.REVIEW_SEED = exports.PRODUCT_SEED = void 0;
exports.PRODUCT_SEED = [
    { name: 'Aurora Wireless Headphones', category: 'Audio', price: 129, rating: 4.9, reviewsCount: 312, emoji: '🎧', badge: 'Bestseller', description: 'Active noise-cancelling over-ear headphones with 40-hour battery life.', stock: 24 },
    { name: 'Linen Lounge Chair', category: 'Home', price: 249, rating: 4.8, reviewsCount: 148, emoji: '🪑', badge: 'Top Rated', description: 'Ergonomic lounge chair upholstered in breathable Belgian linen.', stock: 8 },
    { name: 'Trailblazer Backpack', category: 'Outdoor', price: 89, rating: 4.9, reviewsCount: 274, emoji: '🎒', badge: 'Bestseller', description: 'Weather-resistant 28L pack with padded laptop sleeve and YKK zips.', stock: 31 },
    { name: 'Ceramic Pour-Over Set', category: 'Kitchen', price: 54, rating: 4.7, reviewsCount: 195, emoji: '☕', description: 'Hand-glazed stoneware coffee dripper paired with a thermal mug.', stock: 16 },
    { name: 'Chrono Smartwatch', category: 'Tech', price: 199, rating: 4.8, reviewsCount: 221, emoji: '⌚', badge: 'New', description: 'AMOLED fitness & notification watch with 10-day battery and GPS.', stock: 12 },
    { name: 'Sunset Sneakers', category: 'Fashion', price: 119, rating: 4.7, reviewsCount: 164, emoji: '👟', description: 'Featherweight breathable knit sneakers for daily city miles.', stock: 19 },
    { name: 'Botanica Plant Trio', category: 'Home', price: 39, rating: 4.9, reviewsCount: 289, emoji: '🪴', description: 'Three low-maintenance air-purifying desk plants in matte pots.', stock: 40 },
    { name: 'Lumen Desk Lamp', category: 'Home', price: 45, rating: 4.8, reviewsCount: 207, emoji: '💡', badge: 'Popular', description: 'Stepless warm-to-cool LED task lamp with USB-C charging port.', stock: 27 },
    { name: 'Keystone Mechanical Keyboard', category: 'Tech', price: 149, rating: 4.9, reviewsCount: 183, emoji: '⌨️', badge: 'New', description: 'Hot-swappable 75% wireless mechanical keyboard with tactile switches.', stock: 14 },
    { name: 'Nomad Insulated Tumbler', category: 'Kitchen', price: 32, rating: 4.8, reviewsCount: 142, emoji: '🥤', description: 'Double-wall vacuum stainless tumbler that keeps drinks cold for 24h.', stock: 52 },
    { name: 'Timber Monitor Stand', category: 'Tech', price: 78, rating: 4.7, reviewsCount: 96, emoji: '🖥️', description: 'Solid walnut desk shelf with hidden cable channel and pen tray.', stock: 11 },
    { name: 'Alpine Merino Beanie', category: 'Fashion', price: 34, rating: 4.8, reviewsCount: 118, emoji: '🧶', badge: 'Limited', description: 'Ultra-soft 100% merino wool knit beanie for crisp mornings.', stock: 22 },
];
exports.REVIEW_SEED = [
    {
        productName: 'Aurora Wireless Headphones',
        author: 'Amina R.',
        rating: 5,
        comment: 'Battery lasts the whole week and the fit is comfortable for long study sessions.',
        verified: true,
        createdAt: '2026-10-14T10:00:00.000Z',
    },
    {
        productName: 'Trailblazer Backpack',
        author: 'Daniyal K.',
        rating: 5,
        comment: 'Carried it through a four-day trek. Zips, straps and stitching all held up.',
        verified: true,
        createdAt: '2026-10-18T14:30:00.000Z',
    },
    {
        productName: 'Ceramic Pour-Over Set',
        author: 'Sara M.',
        rating: 4,
        comment: 'Beautiful glaze and my morning coffee tastes cleaner. Packaging was a bit heavy.',
        verified: true,
        createdAt: '2026-10-22T09:15:00.000Z',
    },
    {
        productName: 'Keystone Mechanical Keyboard',
        author: 'Zainab T.',
        rating: 5,
        comment: 'Crisp tactile feedback without waking up the whole house. Bluetooth switches cleanly.',
        verified: true,
        createdAt: '2026-11-02T16:45:00.000Z',
    },
    {
        productName: 'Lumen Desk Lamp',
        author: 'Bilal H.',
        rating: 5,
        comment: 'Warm light mode saves my eyes during late-night NestJS debugging sessions.',
        verified: true,
        createdAt: '2026-11-08T21:10:00.000Z',
    },
    {
        productName: 'Chrono Smartwatch',
        author: 'Hira S.',
        rating: 5,
        comment: 'Screen is super bright outdoors and I only charge it once every nine days.',
        verified: true,
        createdAt: '2026-11-15T11:20:00.000Z',
    },
];
exports.DEMO_USER = {
    name: 'Demo Shopper',
    email: 'demo@marketplace.test',
    password: 'password123',
};
exports.DEMO_ORDER = {
    customer: {
        name: 'Demo Shopper',
        email: 'demo@marketplace.test',
        address: 'House 12, Street 4, F-8/3',
        city: 'Islamabad',
        zip: '44000',
    },
    paymentMethod: 'cash-on-delivery',
    items: [
        { productName: 'Aurora Wireless Headphones', quantity: 1 },
        { productName: 'Trailblazer Backpack', quantity: 2 },
    ],
};
//# sourceMappingURL=seed.data.js.map