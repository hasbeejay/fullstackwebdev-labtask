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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const cart_service_1 = require("../cart/cart.service");
const products_service_1 = require("../products/products.service");
const order_entity_1 = require("./order.entity");
let OrdersService = class OrdersService {
    constructor(orders, cart, products) {
        this.orders = orders;
        this.cart = cart;
        this.products = products;
    }
    async create(userId, input) {
        const cartItems = input.items?.length
            ? input.items
            : (await this.cart.getCart(userId)).items;
        if (!cartItems.length) {
            throw new common_1.BadRequestException('Cannot place an order with an empty cart');
        }
        const items = [];
        for (const { productId, quantity } of cartItems) {
            const product = await this.products.findOne(productId);
            if (quantity > product.stock) {
                throw new common_1.BadRequestException(`${product.name} has insufficient stock`);
            }
            items.push({ productId, quantity, unitPrice: product.price });
        }
        const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
        const tax = Math.round(subtotal * 0.08 * 100) / 100;
        const order = this.orders.create({
            userId,
            customerName: input.customer.name.trim(),
            customerEmail: input.customer.email.trim(),
            customerAddress: input.customer.address.trim(),
            customerCity: input.customer.city.trim(),
            customerZip: input.customer.zip.trim(),
            paymentMethod: input.paymentMethod,
            items,
            subtotal,
            tax,
            total: subtotal + tax,
            status: 'placed',
        });
        const saved = await this.orders.save(order);
        await this.cart.clear(userId);
        return this.toView(saved);
    }
    async findAll(userId) {
        const orders = await this.orders.find({
            where: { userId },
            relations: { items: true },
            order: { createdAt: 'DESC', id: 'DESC' },
        });
        return orders.map((order) => this.toView(order));
    }
    async findOne(userId, id) {
        const order = await this.orders.findOne({
            where: { id, userId },
            relations: { items: true },
        });
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        return this.toView(order);
    }
    toView(order) {
        return {
            id: order.id,
            userId: order.userId,
            customer: {
                name: order.customerName,
                email: order.customerEmail,
                address: order.customerAddress,
                city: order.customerCity,
                zip: order.customerZip,
            },
            paymentMethod: order.paymentMethod,
            items: (order.items ?? []).map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
            })),
            subtotal: order.subtotal,
            tax: order.tax,
            total: order.total,
            status: order.status,
            createdAt: order.createdAt.toISOString(),
        };
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        cart_service_1.CartService,
        products_service_1.ProductsService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map