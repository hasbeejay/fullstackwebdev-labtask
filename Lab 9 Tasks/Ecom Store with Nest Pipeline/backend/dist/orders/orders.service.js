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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const cart_service_1 = require("../cart/cart.service");
const products_service_1 = require("../products/products.service");
let OrdersService = class OrdersService {
    constructor(cart, products) {
        this.cart = cart;
        this.products = products;
        this.orders = [];
    }
    create(userId, input) {
        const cartItems = input.items?.length ? input.items : this.cart.getCart(userId).items;
        if (!cartItems.length)
            throw new common_1.BadRequestException('Cannot place an order with an empty cart');
        const items = cartItems.map(({ productId, quantity }) => {
            const product = this.products.findOne(productId);
            if (quantity > product.stock)
                throw new common_1.BadRequestException(`${product.name} has insufficient stock`);
            return { productId, quantity, unitPrice: product.price };
        });
        const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
        const tax = Math.round(subtotal * 0.08 * 100) / 100;
        const order = {
            id: Date.now(), userId, customer: input.customer, paymentMethod: input.paymentMethod,
            items, subtotal, tax, total: subtotal + tax, status: 'placed', createdAt: new Date().toISOString(),
        };
        this.orders.push(order);
        this.cart.clear(userId);
        return order;
    }
    findAll(userId) {
        return this.orders.filter((order) => order.userId === userId);
    }
    findOne(userId, id) {
        const order = this.orders.find((entry) => entry.userId === userId && entry.id === id);
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        return order;
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [cart_service_1.CartService, products_service_1.ProductsService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map