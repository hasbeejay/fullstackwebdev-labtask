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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const products_service_1 = require("../products/products.service");
const review_entity_1 = require("./review.entity");
let ReviewsService = class ReviewsService {
    constructor(reviews, products) {
        this.reviews = reviews;
        this.products = products;
    }
    async findAll(productId) {
        const reviews = await this.reviews.find({
            where: productId ? { productId } : {},
            relations: { product: true },
            order: { createdAt: 'DESC', id: 'DESC' },
        });
        return reviews.map((review) => this.toView(review));
    }
    async create(input) {
        const product = await this.products.findOne(input.productId);
        const review = this.reviews.create({
            productId: product.id,
            product,
            author: input.author.trim(),
            rating: input.rating,
            comment: input.comment.trim(),
            verified: true,
        });
        const saved = await this.reviews.save(review);
        return this.toView({ ...saved, product });
    }
    toView(review) {
        return {
            id: review.id,
            productId: review.productId,
            productName: review.product?.name ?? '',
            author: review.author,
            rating: review.rating,
            comment: review.comment,
            verified: review.verified,
            createdAt: review.createdAt.toISOString(),
        };
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(review_entity_1.Review)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        products_service_1.ProductsService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map