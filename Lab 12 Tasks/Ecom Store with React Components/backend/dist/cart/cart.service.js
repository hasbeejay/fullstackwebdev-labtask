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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const products_service_1 = require("../products/products.service");
const cart_item_entity_1 = require("./cart-item.entity");
let CartService = class CartService {
    constructor(cartItems, products) {
        this.cartItems = cartItems;
        this.products = products;
    }
    async getCart(userId) {
        const items = await this.cartItems.find({
            where: { userId },
            relations: { product: true },
            order: { id: 'ASC' },
        });
        const views = items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            product: item.product,
            lineTotal: item.product.price * item.quantity,
        }));
        return {
            userId,
            items: views,
            total: views.reduce((sum, item) => sum + item.lineTotal, 0),
        };
    }
    async add(userId, input) {
        const product = await this.products.findOne(input.productId);
        const existing = await this.cartItems.findOneBy({
            userId,
            productId: input.productId,
        });
        const quantity = (existing?.quantity ?? 0) + input.quantity;
        if (quantity > product.stock) {
            throw new common_1.BadRequestException('Requested quantity is unavailable');
        }
        if (existing) {
            existing.quantity = quantity;
            await this.cartItems.save(existing);
        }
        else {
            await this.cartItems.save(this.cartItems.create({
                userId,
                productId: product.id,
                quantity: input.quantity,
            }));
        }
        return this.getCart(userId);
    }
    async remove(userId, productId) {
        await this.cartItems.delete({ userId, productId });
        return this.getCart(userId);
    }
    async clear(userId) {
        await this.cartItems.delete({ userId });
        return this.getCart(userId);
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(cart_item_entity_1.CartItem)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        products_service_1.ProductsService])
], CartService);
//# sourceMappingURL=cart.service.js.map