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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const products_service_1 = require("../products/products.service");
let CartService = class CartService {
    constructor(products) {
        this.products = products;
        this.carts = new Map();
    }
    getCart(userId) {
        const cart = this.carts.get(userId) ?? { userId, items: [] };
        const items = cart.items.map((item) => {
            const product = this.products.findOne(item.productId);
            return { ...item, product, lineTotal: product.price * item.quantity };
        });
        return { userId, items, total: items.reduce((sum, item) => sum + item.lineTotal, 0) };
    }
    add(userId, item) {
        const product = this.products.findOne(item.productId);
        if (item.quantity > product.stock)
            throw new common_1.NotFoundException('Requested quantity is unavailable');
        const cart = this.carts.get(userId) ?? { userId, items: [] };
        const current = cart.items.find((entry) => entry.productId === item.productId);
        if (current)
            current.quantity += item.quantity;
        else
            cart.items.push({ ...item });
        this.carts.set(userId, cart);
        return this.getCart(userId);
    }
    remove(userId, productId) {
        const cart = this.carts.get(userId);
        if (cart)
            cart.items = cart.items.filter((item) => item.productId !== productId);
        return this.getCart(userId);
    }
    clear(userId) {
        this.carts.delete(userId);
        return this.getCart(userId);
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [products_service_1.ProductsService])
], CartService);
//# sourceMappingURL=cart.service.js.map