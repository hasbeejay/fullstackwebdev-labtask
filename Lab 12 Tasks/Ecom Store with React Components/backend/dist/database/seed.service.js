"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SeedService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../auth/user.entity");
const order_entity_1 = require("../orders/order.entity");
const product_entity_1 = require("../products/product.entity");
const review_entity_1 = require("../reviews/review.entity");
const seed_data_1 = require("./seed.data");
let SeedService = SeedService_1 = class SeedService {
    constructor(products, reviews, users, orders) {
        this.products = products;
        this.reviews = reviews;
        this.users = users;
        this.orders = orders;
        this.logger = new common_1.Logger(SeedService_1.name);
    }
    async onApplicationBootstrap() {
        await this.seedProducts();
        const demoUser = await this.seedDemoUser();
        await this.seedReviews();
        await this.seedDemoOrder(demoUser);
    }
    async seedProducts() {
        if ((await this.products.count()) > 0) {
            this.logger.log('Products already present, skipping product seed');
            return;
        }
        await this.products.save(this.products.create(seed_data_1.PRODUCT_SEED));
        this.logger.log(`Seeded ${seed_data_1.PRODUCT_SEED.length} products`);
    }
    async seedDemoUser() {
        const existing = await this.users.findOneBy({ email: seed_data_1.DEMO_USER.email });
        if (existing)
            return existing;
        const user = await this.users.save(this.users.create(seed_data_1.DEMO_USER));
        this.logger.log(`Seeded demo user ${seed_data_1.DEMO_USER.email} / ${seed_data_1.DEMO_USER.password}`);
        return user;
    }
    async seedReviews() {
        if ((await this.reviews.count()) > 0) {
            this.logger.log('Reviews already present, skipping review seed');
            return;
        }
        const products = await this.products.find();
        const byName = new Map(products.map((product) => [product.name, product]));
        const rows = seed_data_1.REVIEW_SEED.flatMap((seed) => {
            const product = byName.get(seed.productName);
            if (!product) {
                this.logger.warn(`Cannot seed review because product "${seed.productName}" is missing`);
                return [];
            }
            return [
                this.reviews.create({
                    productId: product.id,
                    product,
                    author: seed.author,
                    rating: seed.rating,
                    comment: seed.comment,
                    verified: seed.verified,
                    createdAt: new Date(seed.createdAt),
                }),
            ];
        });
        await this.reviews.save(rows);
        this.logger.log(`Seeded ${rows.length} reviews`);
    }
    async seedDemoOrder(demoUser) {
        if (!demoUser)
            return;
        if ((await this.orders.count()) > 0) {
            this.logger.log('Orders already present, skipping demo order seed');
            return;
        }
        const products = await this.products.find();
        const byName = new Map(products.map((product) => [product.name, product]));
        const items = seed_data_1.DEMO_ORDER.items.flatMap((seed) => {
            const product = byName.get(seed.productName);
            if (!product)
                return [];
            return [{ productId: product.id, quantity: seed.quantity, unitPrice: product.price }];
        });
        if (!items.length)
            return;
        const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
        const tax = Math.round(subtotal * 0.08 * 100) / 100;
        await this.orders.save(this.orders.create({
            userId: demoUser.id,
            customerName: seed_data_1.DEMO_ORDER.customer.name,
            customerEmail: seed_data_1.DEMO_ORDER.customer.email,
            customerAddress: seed_data_1.DEMO_ORDER.customer.address,
            customerCity: seed_data_1.DEMO_ORDER.customer.city,
            customerZip: seed_data_1.DEMO_ORDER.customer.zip,
            paymentMethod: seed_data_1.DEMO_ORDER.paymentMethod,
            items,
            subtotal,
            tax,
            total: subtotal + tax,
            status: 'placed',
        }));
        this.logger.log(`Seeded demo order for ${demoUser.email}`);
    }
};
exports.SeedService = SeedService;
exports.SeedService = SeedService = SeedService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(1, (0, typeorm_1.InjectRepository)(review_entity_1.Review)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], SeedService);
//# sourceMappingURL=seed.service.js.map